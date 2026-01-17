from sqlalchemy import Column, String, Double, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
import uuid
from datetime import datetime
from app.core.database import Base


class RoadImage(Base):
    __tablename__ = "road_images"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    road_id = Column(UUID(as_uuid=True), ForeignKey("roads.id"), nullable=True)
    image_path = Column(String, nullable=False)
    original_filename = Column(String, nullable=False)
    lat = Column("lat", Double, nullable=True)
    lon = Column("lon", Double, nullable=True)
    captured_at = Column(DateTime, nullable=True)
    uploaded_at = Column(DateTime, default=datetime.utcnow)
    width = Column("width", Double, nullable=True)
    height = Column("height", Double, nullable=True)
    source = Column(String, nullable=True, default="upload")  # "upload" or "streetview"

    road = relationship("Road", back_populates="images")
    detections = relationship("Detection", back_populates="image", cascade="all, delete-orphan")
    analysis_result = relationship("AnalysisResult", back_populates="image", uselist=False, cascade="all, delete-orphan")
    feedbacks = relationship("Feedback", back_populates="image", cascade="all, delete-orphan")
