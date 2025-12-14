"""
Lead scoring logic using rule-based calculations.
NO machine learning - simple, transparent rules.
"""
from app.models import LeadSource, InterestLevel, LeadCategory


def calculate_lead_score(
    interest_level: InterestLevel,
    budget: float,
    source: LeadSource
) -> int:
    """
    Calculate lead score based on rule-based logic.
    
    Scoring Rules:
    - Interest Level:
      * High → +30 points
      * Medium → +20 points
      * Low → +10 points
    
    - Budget:
      * > $10,000 → +30 points
      * $5,000-$10,000 → +20 points
      * < $5,000 → +10 points
    
    - Source:
      * Referral → +20 points
      * Website → +15 points
      * Ads → +10 points
      * Cold Outreach → +5 points
    
    Returns:
        int: Total score (0-80 possible range)
    """
    score = 0

    # Interest Level scoring
    if interest_level == InterestLevel.HIGH:
        score += 30
    elif interest_level == InterestLevel.MEDIUM:
        score += 20
    elif interest_level == InterestLevel.LOW:
        score += 10

    # Budget scoring
    if budget > 10000:
        score += 30
    elif budget >= 5000:
        score += 20
    else:
        score += 10

    # Source scoring
    if source == LeadSource.REFERRAL:
        score += 20
    elif source == LeadSource.WEBSITE:
        score += 15
    elif source == LeadSource.ADS:
        score += 10
    elif source == LeadSource.COLD_OUTREACH:
        score += 5

    return score


def get_lead_category(score: int) -> LeadCategory:
    """
    Categorize lead based on score.
    
    Categories:
    - Hot: score >= 70
    - Warm: 40 <= score < 70
    - Cold: score < 40
    
    Args:
        score: The calculated lead score
    
    Returns:
        LeadCategory: The category (Hot, Warm, or Cold)
    """
    if score >= 70:
        return LeadCategory.HOT
    elif score >= 40:
        return LeadCategory.WARM
    else:
        return LeadCategory.COLD


