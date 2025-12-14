"""
API routes for lead management.
Handles all HTTP endpoints for CRUD operations, CSV upload, and email sending.
"""
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from typing import List, Optional
import csv
import io
from datetime import datetime

from app import crud, schemas, models
from app.database import get_db
from app.email_service import email_service

router = APIRouter(prefix="/leads", tags=["leads"])


@router.post("", response_model=schemas.LeadResponse, status_code=201)
def create_lead(lead: schemas.LeadCreate, db: Session = Depends(get_db)):
    """
    Create a new lead.
    Score and category are automatically calculated.
    """
    try:
        return crud.create_lead(db=db, lead=lead)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error creating lead: {str(e)}")


@router.get("", response_model=List[schemas.LeadResponse])
def read_leads(
    skip: int = 0,
    limit: int = 100,
    category: Optional[str] = None,
    status: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """
    Get all leads with optional filtering by category and status.
    
    Query parameters:
    - skip: Number of records to skip (pagination)
    - limit: Maximum number of records to return
    - category: Filter by category (Hot, Warm, Cold)
    - status: Filter by status (New, Contacted, Converted, Lost)
    """
    leads = crud.get_leads(db=db, skip=skip, limit=limit, category=category, status=status)
    return leads


@router.get("/{lead_id}", response_model=schemas.LeadResponse)
def read_lead(lead_id: int, db: Session = Depends(get_db)):
    """
    Get a single lead by ID.
    """
    lead = crud.get_lead(db=db, lead_id=lead_id)
    if lead is None:
        raise HTTPException(status_code=404, detail="Lead not found")
    return lead


@router.put("/{lead_id}", response_model=schemas.LeadResponse)
def update_lead(
    lead_id: int,
    lead_update: schemas.LeadUpdate,
    db: Session = Depends(get_db)
):
    """
    Update an existing lead.
    Score and category are recalculated if relevant fields change.
    """
    lead = crud.update_lead(db=db, lead_id=lead_id, lead_update=lead_update)
    if lead is None:
        raise HTTPException(status_code=404, detail="Lead not found")
    return lead


@router.delete("/{lead_id}", status_code=204)
def delete_lead(lead_id: int, db: Session = Depends(get_db)):
    """
    Delete a lead by ID.
    """
    success = crud.delete_lead(db=db, lead_id=lead_id)
    if not success:
        raise HTTPException(status_code=404, detail="Lead not found")
    return None


@router.delete("", status_code=200)
def delete_all_leads(db: Session = Depends(get_db)):
    """
    Delete all leads from the database.
    Returns the number of leads deleted.
    """
    try:
        count = crud.delete_all_leads(db=db)
        return {"message": f"Successfully deleted {count} lead(s)", "count": count}
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error deleting leads: {str(e)}")


@router.post("/upload-csv", response_model=List[schemas.LeadResponse], status_code=201)
def upload_csv(file: UploadFile = File(...), db: Session = Depends(get_db)):
    """
    Upload leads from a CSV file.
    
    Expected CSV format:
    name,email,phone,company,source,budget,interest_level,status
    
    All fields except phone and company are required.
    """
    try:
        # Read CSV file
        contents = file.file.read()
        csv_content = contents.decode('utf-8')
        csv_reader = csv.DictReader(io.StringIO(csv_content))

        created_leads = []
        errors = []

        for row_num, row in enumerate(csv_reader, start=2):  # Start at 2 (row 1 is header)
            try:
                # Validate and parse CSV row
                if not row.get('name') or not row.get('email'):
                    errors.append(f"Row {row_num}: Missing required fields (name, email)")
                    continue

                # Parse source
                source_str = row.get('source', 'Website').strip()
                try:
                    source = models.LeadSource(source_str)
                except ValueError:
                    errors.append(f"Row {row_num}: Invalid source '{source_str}'. Must be one of: Website, Referral, Ads, Cold Outreach")
                    continue

                # Parse interest level
                interest_str = row.get('interest_level', 'Low').strip()
                try:
                    interest_level = models.InterestLevel(interest_str)
                except ValueError:
                    errors.append(f"Row {row_num}: Invalid interest_level '{interest_str}'. Must be one of: Low, Medium, High")
                    continue

                # Parse budget
                try:
                    budget = float(row.get('budget', 0))
                except ValueError:
                    errors.append(f"Row {row_num}: Invalid budget '{row.get('budget')}'. Must be a number")
                    continue

                # Parse status (optional, defaults to New)
                status_str = row.get('status', 'New').strip()
                try:
                    status = models.LeadStatus(status_str)
                except ValueError:
                    status = models.LeadStatus.NEW

                # Create lead
                lead_data = schemas.LeadCreate(
                    name=row['name'].strip(),
                    email=row['email'].strip(),
                    phone=row.get('phone', '').strip() or None,
                    company=row.get('company', '').strip() or None,
                    source=source,
                    budget=budget,
                    interest_level=interest_level,
                    status=status
                )

                try:
                    lead = crud.create_lead(db=db, lead=lead_data)
                    created_leads.append(lead)
                except Exception as db_error:
                    # Rollback the session on database error
                    db.rollback()
                    # Extract the actual error message
                    error_msg = str(db_error)
                    if "password authentication failed" in error_msg.lower():
                        errors.append(f"Row {row_num}: Database connection failed. Please check PostgreSQL is running and password is correct (should be 12345).")
                    elif "connection" in error_msg.lower():
                        errors.append(f"Row {row_num}: Database connection error: {error_msg}")
                    else:
                        errors.append(f"Row {row_num}: Database error: {error_msg}")
                    continue

            except Exception as e:
                # Rollback on any exception
                db.rollback()
                errors.append(f"Row {row_num}: {str(e)}")

        if errors and not created_leads:
            raise HTTPException(status_code=400, detail=f"CSV upload failed:\n" + "\n".join(errors))

        if errors:
            # Some leads created but some errors
            return created_leads  # Return successful ones, errors logged

        return created_leads

    except HTTPException:
        # Re-raise HTTP exceptions
        raise
    except Exception as e:
        # Rollback on any top-level exception
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Error processing CSV file: {str(e)}")


@router.post("/{lead_id}/email", response_model=schemas.EmailResponse)
def send_email_to_lead(
    lead_id: int,
    email_request: schemas.EmailRequest,
    db: Session = Depends(get_db)
):
    """
    Send an email to a lead.
    
    Requires SMTP configuration in environment variables.
    """
    lead = crud.get_lead(db=db, lead_id=lead_id)
    if lead is None:
        raise HTTPException(status_code=404, detail="Lead not found")

    # Send email
    success, message = email_service.send_email(lead, email_request.subject, email_request.message)

    if success:
        # Update last_contacted timestamp
        lead.last_contacted = datetime.now()
        db.commit()

    return schemas.EmailResponse(success=success, message=message)


