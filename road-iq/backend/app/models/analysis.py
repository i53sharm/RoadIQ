from sqlalchemy import Column, String, Integer, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
import uuid
from datetime import datetime
from app.core.database import Base


class AnalysisResult(Base):
    __tablename__ = "analysis_results"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    image_id = Column(UUID(as_uuid=True), ForeignKey("road_images.id"), nullable=False, unique=True)
    score = Column(Integer, nullable=False)
    pothole_count = Column(Integer, default=0)
    crack_count = Column(Integer, default=0)
    lane_fade_count = Column(Integer, default=0)
    patch_count = Column(Integer, default=0)
    severity = Column(String, nullable=False)
    recommendations = Column(JSONB, nullable=False)
    impact = Column(JSONB, nullable=True)
    model_version = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    image = relationship("RoadImage", back_populates="analysis_result")
