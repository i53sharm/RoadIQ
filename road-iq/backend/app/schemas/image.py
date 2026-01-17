from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from uuid import UUID


class DetectionSchema(BaseModel):
    label: str
    confidence: float
    x1: float
    y1: float
    x2: float
    y2: float

    class Config:
        from_attributes = True


class ImageUpload(BaseModel):
    lat: Optional[float] = None
    lon: Optional[float] = None
    road_name: Optional[str] = None


class ImageResponse(BaseModel):
    image_id: UUID
    image_url: str
    width: Optional[float]
    height: Optional[float]
    detections: List[DetectionSchema]
    result: "AnalysisResponse"

    class Config:
        from_attributes = True


class ImageListItem(BaseModel):
    id: UUID
    original_filename: str
    uploaded_at: datetime
    lat: Optional[float]
    lon: Optional[float]
    score: Optional[int]
    severity: Optional[str]

    class Config:
        from_attributes = True


class ImageListResponse(BaseModel):
    images: List[ImageListItem]
    total: int
    limit: int
    offset: int


from app.schemas.analysis import AnalysisResponse

ImageResponse.model_rebuild()
