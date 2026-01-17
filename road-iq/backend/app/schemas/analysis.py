from pydantic import BaseModel
from typing import List, Dict, Optional
from uuid import UUID


class RecommendationSchema(BaseModel):
    title: str
    reason: str


class ImpactNoteSchema(BaseModel):
    title: str
    reason: str


class ImpactSchema(BaseModel):
    traffic_disruption: str
    lane_closure_risk: str
    safety_risk: str
    notes: List[ImpactNoteSchema]


class AnalysisResponse(BaseModel):
    score: int
    severity: str
    counts: Dict[str, int]
    recommendations: List[RecommendationSchema]
    impact: Optional[ImpactSchema] = None
    model_version: str

    class Config:
        from_attributes = True
