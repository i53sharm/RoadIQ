from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Query
from fastapi.responses import FileResponse, StreamingResponse
from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import Optional, List
from uuid import UUID
import io

from app.core.database import get_db
from app.models.image import RoadImage
from app.models.detection import Detection
from app.models.analysis import AnalysisResult
from app.models.road import Road
from app.schemas.image import ImageResponse, ImageListResponse, ImageListItem, DetectionSchema
from app.schemas.analysis import AnalysisResponse, RecommendationSchema, ImpactSchema, ImpactNoteSchema
from app.services.storage import StorageService
from app.services.inference import InferenceService
from app.services.scoring import ScoringService
from app.services.recommendations import RecommendationsService
from app.services.impact import ImpactService
from app.core.logging import logger

router = APIRouter()


@router.post("/analyze-image", response_model=ImageResponse)
async def analyze_image(
    file: UploadFile = File(...),
    lat: Optional[float] = Form(None),
    lon: Optional[float] = Form(None),
    road_name: Optional[str] = Form(None),
    db: Session = Depends(get_db),
):
    """Upload and analyze a road image."""
    # Check model availability
    inference_service = InferenceService.get_instance()
    if not inference_service.is_model_available():
        error_msg = inference_service.get_model_error() or "Model not loaded. Please check MODEL_PATH configuration."
        raise HTTPException(
            status_code=503,
            detail=f"Model not available: {error_msg}"
        )

    # Read file content
    file_content = await file.read()
    
    # Save image
    image_path, width, height = StorageService.save_image(file_content, file.filename)
    
    # Create or get road
    road = None
    if road_name:
        road = db.query(Road).filter(Road.name == road_name).first()
        if not road:
            road = Road(name=road_name, lat=lat, lon=lon)
            db.add(road)
            db.flush()
    
    # Create image record
    image = RoadImage(
        road_id=road.id if road else None,
        image_path=image_path,
        original_filename=file.filename,
        lat=lat,
        lon=lon,
        width=width,
        height=height,
        source="upload",
    )
    db.add(image)
    db.flush()
    
    try:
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
        
    except Exception as e:
        db.rollback()
        logger.error(f"Error during analysis: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")


@router.get("/images", response_model=ImageListResponse)
async def list_images(
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    severity: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    """List analyzed images."""
    query = db.query(RoadImage).join(AnalysisResult, RoadImage.id == AnalysisResult.image_id)
    
    if severity:
        query = query.filter(AnalysisResult.severity == severity)
    
    total = query.count()
    
    images = query.order_by(desc(RoadImage.uploaded_at)).offset(offset).limit(limit).all()
    
    items = []
    for img in images:
        analysis = img.analysis_result
        items.append(
            ImageListItem(
                id=img.id,
                original_filename=img.original_filename,
                uploaded_at=img.uploaded_at,
                lat=img.lat,
                lon=img.lon,
                score=analysis.score if analysis else None,
                severity=analysis.severity if analysis else None,
            )
        )
    
    return ImageListResponse(images=items, total=total, limit=limit, offset=offset)


@router.get("/images/{image_id}", response_model=ImageResponse)
async def get_image(image_id: UUID, db: Session = Depends(get_db)):
    """Get analysis details for an image."""
    image = db.query(RoadImage).filter(RoadImage.id == image_id).first()
    if not image:
        raise HTTPException(status_code=404, detail="Image not found")
    
    analysis = image.analysis_result
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")
    
    detections = image.detections
    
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
        width=image.width,
        height=image.height,
        detections=detection_schemas,
        result=analysis_response,
    )


@router.get("/images/{image_id}/file")
async def get_image_file(image_id: UUID, db: Session = Depends(get_db)):
    """Get image file bytes."""
    image = db.query(RoadImage).filter(RoadImage.id == image_id).first()
    if not image:
        raise HTTPException(status_code=404, detail="Image not found")
    
    try:
        image_bytes = StorageService.read_image_bytes(image.image_path)
        return StreamingResponse(
            io.BytesIO(image_bytes),
            media_type="image/jpeg",
        )
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="Image file not found")


@router.delete("/images/{image_id}")
async def delete_image(image_id: UUID, db: Session = Depends(get_db)):
    """Delete an image and its associated analysis, detections, and file."""
    image = db.query(RoadImage).filter(RoadImage.id == image_id).first()
    if not image:
        raise HTTPException(status_code=404, detail="Image not found")
    
    try:
        # Get image path before deletion
        image_path = image.image_path
        
        # Delete from database (cascade will handle detections, analysis_result, feedbacks)
        db.delete(image)
        db.commit()
        
        # Delete physical file
        try:
            StorageService.delete_image(image_path)
        except Exception as e:
            logger.warning(f"Failed to delete image file {image_path}: {str(e)}")
            # Don't fail the request if file deletion fails
        
        logger.info(f"Deleted image {image_id} and associated data")
        return {"message": "Image and associated data deleted successfully"}
        
    except Exception as e:
        db.rollback()
        logger.error(f"Error deleting image {image_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to delete image: {str(e)}")
