from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
import requests
from pathlib import Path
import uuid
from datetime import datetime
from PIL import Image
import io

from app.core.database import get_db
from app.core.config import settings
from app.core.logging import logger
from app.models.image import RoadImage
from app.models.detection import Detection
from app.models.analysis import AnalysisResult
from app.schemas.image import ImageResponse, DetectionSchema
from app.schemas.analysis import AnalysisResponse, RecommendationSchema, ImpactSchema, ImpactNoteSchema
from app.services.storage import StorageService
from app.services.inference import InferenceService
from app.services.scoring import ScoringService
from app.services.recommendations import RecommendationsService
from app.services.impact import ImpactService

router = APIRouter()


class StreetViewRequest(BaseModel):
    lat: float
    lon: float
    heading: float = 0.0
    pitch: float = 0.0
    fov: float = 90.0


def fetch_streetview_image(
    lat: float,
    lon: float,
    heading: float,
    pitch: float,
    fov: float,
) -> bytes:
    """
    Fetch Street View image from Google Street View Static API.
    
    Returns:
        Image bytes
    """
    if not settings.GOOGLE_MAPS_API_KEY:
        raise HTTPException(
            status_code=503,
            detail="Google Maps API key not configured. Please set GOOGLE_MAPS_API_KEY in environment variables."
        )
    
    # Check usage limits before making API call
    from app.services.usage_tracker import UsageTracker
    can_call, warning = UsageTracker.can_make_call()
    if not can_call:
        raise HTTPException(
            status_code=429,
            detail=warning or "Monthly API limit reached. Please wait until next month."
        )
    
    # Construct Street View Static API URL
    base_url = "https://maps.googleapis.com/maps/api/streetview"
    params = {
        "size": f"{settings.STREETVIEW_IMAGE_WIDTH}x{settings.STREETVIEW_IMAGE_HEIGHT}",
        "location": f"{lat},{lon}",
        "heading": heading,
        "pitch": pitch,
        "fov": fov,
        "key": settings.GOOGLE_MAPS_API_KEY,
    }
    
    url = f"{base_url}?{'&'.join(f'{k}={v}' for k, v in params.items())}"
    
    try:
        response = requests.get(url, timeout=10)

        content_type = response.headers.get("content-type", "")
        if response.status_code == 403 or (
            not content_type.startswith("image/") and response.status_code >= 400
        ):
            error_msg = "Street View Static API access denied for this API key."
            if response.content:
                try:
                    error_data = response.json()
                    error_msg = error_data.get("error_message", error_msg)
                except ValueError:
                    error_msg = response.text[:300] or error_msg
            raise HTTPException(
                status_code=403,
                detail=(
                    "Street View Static API is not enabled for this API key. "
                    "In Google Cloud Console: (1) APIs & Services → Library → enable "
                    "'Street View Static API', then (2) Credentials → your API key → "
                    "API restrictions → add 'Street View Static API' to the allowlist."
                ),
            )

        response.raise_for_status()

        if not content_type.startswith("image/"):
            error_data = response.json() if response.content else {}
            error_msg = error_data.get("error_message", "Street View image not available at this location")
            raise HTTPException(
                status_code=404,
                detail=f"Street View image not available: {error_msg}",
            )
        
        # Record API call usage (only if successful)
        from app.services.usage_tracker import UsageTracker
        UsageTracker.record_call("streetview")
        
        return response.content
        
    except requests.exceptions.RequestException as e:
        logger.error(f"Failed to fetch Street View image: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to fetch Street View image: {str(e)}"
        )


@router.post("/analyze-streetview", response_model=ImageResponse)
async def analyze_streetview(
    request: StreetViewRequest,
    db: Session = Depends(get_db),
):
    """Analyze a Street View image at the specified location."""
    # Check model availability
    inference_service = InferenceService.get_instance()
    if not inference_service.is_model_available():
        raise HTTPException(
            status_code=503,
            detail={
                "error": "Model not available",
                "message": inference_service.get_model_error() or "Model not loaded. Please check MODEL_PATH configuration."
            }
        )
    
    try:
        # Fetch Street View image
        image_bytes = fetch_streetview_image(
            request.lat,
            request.lon,
            request.heading,
            request.pitch,
            request.fov,
        )
        
        # Generate filename
        filename = f"streetview_{uuid.uuid4().hex[:8]}.jpg"
        
        # Save image
        image_path, width, height = StorageService.save_image(image_bytes, filename)
        
        # Create image record
        image = RoadImage(
            road_id=None,
            image_path=image_path,
            original_filename=filename,
            lat=request.lat,
            lon=request.lon,
            captured_at=datetime.utcnow(),
            width=width,
            height=height,
            source="streetview",
        )
        db.add(image)
        db.flush()
        
        # Run inference
        detections_raw = inference_service.run_inference(image_path)
        
        # Create detection records
        detections = []
        for det in detections_raw:
            detection = Detection(
                image_id=image.id,
                label=det.label,
                confidence=det.confidence,
                x1=det.x1,
                y1=det.y1,
                x2=det.x2,
                y2=det.y2,
            )
            db.add(detection)
            detections.append(detection)
        db.flush()
        
        # Compute score
        score_result = ScoringService.compute_score(detections_raw, width, height)
        
        # Generate recommendations
        recommendations = RecommendationsService.generate_recommendations(
            score_result["counts"],
            score_result["score"],
            score_result["damage_ratio"],
        )
        
        # Compute impact (only pothole and crack are detected)
        impact = ImpactService.compute_impact(
            severity=score_result["severity"],
            score=score_result["score"],
            pothole_count=score_result["counts"]["pothole"],
            crack_count=score_result["counts"]["crack"],
            lane_fade_count=0,  # Not trained
            patch_count=0,  # Not trained
            damage_ratio=score_result["damage_ratio"],
        )
        
        # Create analysis result
        analysis = AnalysisResult(
            image_id=image.id,
            score=score_result["score"],
            pothole_count=score_result["counts"]["pothole"],
            crack_count=score_result["counts"]["crack"],
            lane_fade_count=0,  # Not trained
            patch_count=0,  # Not trained
            severity=score_result["severity"],
            recommendations=[{"title": r.title, "reason": r.reason} for r in recommendations],
            impact=impact,
            model_version="yolov8n-roads-v0",
        )
        db.add(analysis)
        db.commit()
        
        # Build response
        detection_schemas = [
            DetectionSchema(
                label=d.label,
                confidence=d.confidence,
                x1=d.x1,
                y1=d.y1,
                x2=d.x2,
                y2=d.y2,
            )
            for d in detections
        ]
        
        # Build impact schema if present
        impact_schema = None
        if analysis.impact:
            impact_schema = ImpactSchema(
                traffic_disruption=analysis.impact["traffic_disruption"],
                lane_closure_risk=analysis.impact["lane_closure_risk"],
                safety_risk=analysis.impact["safety_risk"],
                notes=[ImpactNoteSchema(**note) for note in analysis.impact["notes"]],
            )
        
        analysis_response = AnalysisResponse(
            score=analysis.score,
            severity=analysis.severity,
            counts={
                "pothole": analysis.pothole_count,
                "crack": analysis.crack_count,
                "lane_fade": analysis.lane_fade_count,
                "patch": analysis.patch_count,
            },
            recommendations=[RecommendationSchema(**r) for r in analysis.recommendations],
            impact=impact_schema,
            model_version=analysis.model_version or "unknown",
        )
        
        return ImageResponse(
            image_id=image.id,
            image_url=f"/api/images/{image.id}/file",
            width=width,
            height=height,
            detections=detection_schemas,
            result=analysis_response,
        )
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        logger.error(f"Error during Street View analysis: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")
