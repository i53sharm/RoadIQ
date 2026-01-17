from pydantic import BaseModel
from typing import List, Dict
from uuid import UUID


class RecommendationSchema(BaseModel):
    title: str
    reason: str


class AnalysisResponse(BaseModel):
    score: int
    severity: str
    counts: Dict[str, int]
    recommendations: List[RecommendationSchema]
    model_version: str

    class Config:
        from_attributes = True
