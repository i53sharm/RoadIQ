from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.models.image import RoadImage
from app.models.analysis import AnalysisResult
from app.schemas.map import MapPointResponse

router = APIRouter()


@router.get("/map/points", response_model=List[MapPointResponse])
async def get_map_points(db: Session = Depends(get_db)):
    """Get map points with scores for visualization."""
    # Get all images with location and analysis
    images = (
        db.query(RoadImage)
        .join(AnalysisResult, RoadImage.id == AnalysisResult.image_id)
        .filter(RoadImage.lat.isnot(None))
        .filter(RoadImage.lon.isnot(None))
        .all()
    )
    
    points = []
    for image in images:
        analysis = image.analysis_result
        if analysis:
            points.append(
                MapPointResponse(
                    lat=image.lat,
                    lon=image.lon,
                    score=analysis.score,
                    severity=analysis.severity,
                    image_id=image.id,
                )
            )
    
    return points
