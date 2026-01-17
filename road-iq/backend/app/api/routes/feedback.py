from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from uuid import UUID

from app.core.database import get_db
from app.models.feedback import Feedback
from app.models.image import RoadImage
from app.schemas.feedback import FeedbackCreate, FeedbackResponse

router = APIRouter()


@router.post("/images/{image_id}/feedback", response_model=FeedbackResponse)
async def create_feedback(
    image_id: UUID,
    feedback_data: FeedbackCreate,
    db: Session = Depends(get_db),
):
    """Create feedback for an image or detection."""
    # Verify image exists
    image = db.query(RoadImage).filter(RoadImage.id == image_id).first()
    if not image:
        raise HTTPException(status_code=404, detail="Image not found")
    
    # Create feedback
    feedback = Feedback(
        image_id=image_id,
        detection_id=feedback_data.detection_id,
        feedback_type=feedback_data.feedback_type,
        new_label=feedback_data.new_label,
        note=feedback_data.note,
    )
    
    db.add(feedback)
    db.commit()
    db.refresh(feedback)
    
    return FeedbackResponse(
        id=feedback.id,
        image_id=feedback.image_id,
        detection_id=feedback.detection_id,
        feedback_type=feedback.feedback_type,
        new_label=feedback.new_label,
        note=feedback.note,
        created_at=feedback.created_at,
    )
