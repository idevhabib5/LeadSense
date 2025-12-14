"""
SQLAlchemy database models.
Defines the Lead table structure.
"""
from sqlalchemy import Column, Integer, String, Float, DateTime, Enum as SQLEnum
from sqlalchemy.sql import func
from app.database import Base
import enum


class LeadSource(str, enum.Enum):
    """Enum for lead source types."""
    WEBSITE = "Website"
    REFERRAL = "Referral"
    ADS = "Ads"
    COLD_OUTREACH = "Cold Outreach"


class InterestLevel(str, enum.Enum):
    """Enum for interest levels."""
    LOW = "Low"
    MEDIUM = "Medium"
    HIGH = "High"


class LeadStatus(str, enum.Enum):
    """Enum for lead status."""
    NEW = "New"
    CONTACTED = "Contacted"
    CONVERTED = "Converted"
    LOST = "Lost"


class LeadCategory(str, enum.Enum):
    """Enum for lead categories based on score."""
    HOT = "Hot"
    WARM = "Warm"
    COLD = "Cold"


class Lead(Base):
    """
    Lead model representing a customer lead.
    All fields are stored in the database.
    """
    __tablename__ = "leads"

    # Primary key
    id = Column(Integer, primary_key=True, index=True)

    # Basic information
    name = Column(String, nullable=False, index=True)
    email = Column(String, nullable=False, index=True)
    phone = Column(String, nullable=True)
    company = Column(String, nullable=True)

    # Lead details
    source = Column(SQLEnum(LeadSource), nullable=False)
    budget = Column(Float, nullable=False)
    interest_level = Column(SQLEnum(InterestLevel), nullable=False)

    # Status and tracking
    status = Column(SQLEnum(LeadStatus), nullable=False, default=LeadStatus.NEW)
    last_contacted = Column(DateTime, nullable=True)

    # Calculated fields
    score = Column(Integer, nullable=False, default=0)
    category = Column(SQLEnum(LeadCategory), nullable=False, default=LeadCategory.COLD)

    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)


