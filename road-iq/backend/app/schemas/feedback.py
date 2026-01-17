from pydantic import BaseModel
from typing import Optional
from uuid import UUID
from datetime import datetime


class FeedbackCreate(BaseModel):
    detection_id: Optional[UUID] = None
    feedback_type: str  # confirm, remove, relabeled
    new_label: Optional[str] = None
    note: Optional[str] = None


class FeedbackResponse(BaseModel):
    id: UUID
    image_id: UUID
    detection_id: Optional[UUID]
    feedback_type: str
    new_label: Optional[str]
    note: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True
