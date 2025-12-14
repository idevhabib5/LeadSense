"""
CRUD operations for Lead model.
Handles all database interactions.
"""
from sqlalchemy.orm import Session
from sqlalchemy import or_
from typing import List, Optional
from app import models, schemas
from app.scoring import calculate_lead_score, get_lead_category
from datetime import datetime


def create_lead(db: Session, lead: schemas.LeadCreate) -> models.Lead:
    """
    Create a new lead in the database.
    Automatically calculates score and category.
    
    Args:
        db: Database session
        lead: Lead creation schema
    
    Returns:
        Created Lead model instance
    
    Raises:
        Exception: If database operation fails
    """
    try:
        # Calculate score and category
        score = calculate_lead_score(lead.interest_level, lead.budget, lead.source)
        category = get_lead_category(score)

        # Create database model
        db_lead = models.Lead(
            name=lead.name,
            email=lead.email,
            phone=lead.phone,
            company=lead.company,
            source=lead.source,
            budget=lead.budget,
            interest_level=lead.interest_level,
            status=lead.status,
            score=score,
            category=category
        )

        db.add(db_lead)
        db.commit()
        db.refresh(db_lead)
        return db_lead
    except Exception as e:
        # Rollback on error
        db.rollback()
        raise


def get_lead(db: Session, lead_id: int) -> Optional[models.Lead]:
    """
    Get a single lead by ID.
    
    Args:
        db: Database session
        lead_id: Lead ID
    
    Returns:
        Lead model instance or None if not found
    """
    return db.query(models.Lead).filter(models.Lead.id == lead_id).first()


def get_leads(
    db: Session,
    skip: int = 0,
    limit: int = 100,
    category: Optional[str] = None,
    status: Optional[str] = None
) -> List[models.Lead]:
    """
    Get all leads with optional filtering.
    
    Args:
        db: Database session
        skip: Number of records to skip (for pagination)
        limit: Maximum number of records to return
        category: Filter by category (Hot, Warm, Cold)
        status: Filter by status (New, Contacted, Converted, Lost)
    
    Returns:
        List of Lead model instances
    """
    query = db.query(models.Lead)

    # Apply filters
    if category:
        try:
            category_enum = models.LeadCategory(category)
            query = query.filter(models.Lead.category == category_enum)
        except ValueError:
            pass  # Invalid category, ignore filter

    if status:
        try:
            status_enum = models.LeadStatus(status)
            query = query.filter(models.Lead.status == status_enum)
        except ValueError:
            pass  # Invalid status, ignore filter

    return query.offset(skip).limit(limit).all()


def update_lead(
    db: Session,
    lead_id: int,
    lead_update: schemas.LeadUpdate
) -> Optional[models.Lead]:
    """
    Update an existing lead.
    Recalculates score and category if relevant fields changed.
    
    Args:
        db: Database session
        lead_id: Lead ID
        lead_update: Lead update schema
    
    Returns:
        Updated Lead model instance or None if not found
    """
    db_lead = get_lead(db, lead_id)
    if not db_lead:
        return None

    # Update fields
    update_data = lead_update.dict(exclude_unset=True)
    
    # Check if fields affecting score are being updated
    needs_recalculation = any(
        field in update_data
        for field in ['interest_level', 'budget', 'source']
    )

    for field, value in update_data.items():
        setattr(db_lead, field, value)

    # Recalculate score and category if needed
    if needs_recalculation:
        db_lead.score = calculate_lead_score(
            db_lead.interest_level,
            db_lead.budget,
            db_lead.source
        )
        db_lead.category = get_lead_category(db_lead.score)

    db.commit()
    db.refresh(db_lead)
    return db_lead


def delete_lead(db: Session, lead_id: int) -> bool:
    """
    Delete a lead by ID.
    
    Args:
        db: Database session
        lead_id: Lead ID
    
    Returns:
        True if deleted, False if not found
    """
    db_lead = get_lead(db, lead_id)
    if not db_lead:
        return False

    db.delete(db_lead)
    db.commit()
    return True


def delete_all_leads(db: Session) -> int:
    """
    Delete all leads from the database.
    
    Args:
        db: Database session
    
    Returns:
        Number of leads deleted
    """
    try:
        count = db.query(models.Lead).count()
        db.query(models.Lead).delete()
        db.commit()
        return count
    except Exception as e:
        db.rollback()
        raise

