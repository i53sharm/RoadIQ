from pydantic import BaseModel
from typing import Optional
from uuid import UUID


class MapPointResponse(BaseModel):
    lat: float
    lon: float
    score: int
    severity: str
    image_id: UUID

    class Config:
        from_attributes = True
