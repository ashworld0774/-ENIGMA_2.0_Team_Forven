"""
Pydantic schemas for request/response validation
"""
from pydantic import BaseModel, Field
from typing import List, Optional


class PredictionRequest(BaseModel):
    """Request schema for lung score prediction"""
    pm25_history: List[float] = Field(
        ...,
        min_length=1,
        max_length=30,
        description="Last 7 days of PM2.5 values"
    )
    outdoor_hours: List[float] = Field(
        ...,
        min_length=1,
        max_length=30,
        description="Last 7 days of outdoor hours"
    )
    score_history: List[float] = Field(
        ...,
        min_length=1,
        max_length=30,
        description="Last 7 days of Lung Impact Scores"
    )

    class Config:
        json_schema_extra = {
            "example": {
                "pm25_history": [45.2, 52.1, 38.7, 61.3, 55.8, 42.1, 48.9],
                "outdoor_hours": [3, 2, 4, 1, 2, 3, 2],
                "score_history": [35, 42, 28, 55, 48, 33, 40]
            }
        }


class PredictionResponse(BaseModel):
    """Response schema for predictions"""
    predicted_score: float = Field(..., ge=0, le=100)
    risk_level: str
    confidence: float = Field(..., ge=0, le=1)
    predicted_pm25: Optional[float] = None
    method: str = "linear_regression"
    trend: str = "stable"


class HealthResponse(BaseModel):
    """Health check response"""
    status: str
    model_loaded: bool
    version: str