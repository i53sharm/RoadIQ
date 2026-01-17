from sqlalchemy import Column, String, Double, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
import uuid
from datetime import datetime
from app.core.database import Base


class Detection(Base):
    __tablename__ = "detections"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    image_id = Column(UUID(as_uuid=True), ForeignKey("road_images.id"), nullable=False)
    label = Column(String, nullable=False)
    confidence = Column(Double, nullable=False)
    x1 = Column("x1", Double, nullable=False)
    y1 = Column("y1", Double, nullable=False)
    x2 = Column("x2", Double, nullable=False)
    y2 = Column("y2", Double, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    image = relationship("RoadImage", back_populates="detections")
