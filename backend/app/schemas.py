"""
Pydantic schemas for request/response validation.
Ensures data integrity and provides clear API contracts.
"""
from pydantic import BaseModel, EmailStr, Field, validator
from typing import Optional
from datetime import datetime
from app.models import LeadSource, InterestLevel, LeadStatus, LeadCategory


class LeadBase(BaseModel):
    """Base schema with common lead fields."""
    name: str = Field(..., min_length=1, max_length=200)
    email: EmailStr
    phone: Optional[str] = Field(None, max_length=20)
    company: Optional[str] = Field(None, max_length=200)
    source: LeadSource
    budget: float = Field(..., ge=0)
    interest_level: InterestLevel
    status: LeadStatus = LeadStatus.NEW


class LeadCreate(LeadBase):
    """Schema for creating a new lead."""
    pass


class LeadUpdate(BaseModel):
    """Schema for updating a lead (all fields optional)."""
    name: Optional[str] = Field(None, min_length=1, max_length=200)
    email: Optional[EmailStr] = None
    phone: Optional[str] = Field(None, max_length=20)
    company: Optional[str] = Field(None, max_length=200)
    source: Optional[LeadSource] = None
    budget: Optional[float] = Field(None, ge=0)
    interest_level: Optional[InterestLevel] = None
    status: Optional[LeadStatus] = None
    last_contacted: Optional[datetime] = None


class LeadResponse(LeadBase):
    """Schema for lead response (includes calculated fields)."""
    id: int
    score: int
    category: LeadCategory
    last_contacted: Optional[datetime]
    created_at: datetime

    class Config:
        from_attributes = True


class EmailRequest(BaseModel):
    """Schema for email sending request."""
    subject: str = Field(..., min_length=1, max_length=200)
    message: str = Field(..., min_length=1)


class EmailResponse(BaseModel):
    """Schema for email sending response."""
    success: bool
    message: str


