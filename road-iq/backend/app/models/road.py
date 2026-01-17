from sqlalchemy import Column, String, Double, DateTime
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
import uuid
from datetime import datetime
from app.core.database import Base


class Road(Base):
    __tablename__ = "roads"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String, nullable=True)
    city = Column(String, nullable=True)
    lat = Column("lat", Double, nullable=True)
    lon = Column("lon", Double, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    images = relationship("RoadImage", back_populates="road")
