from fastapi import APIRouter
from app.services.inference import InferenceService

router = APIRouter()


@router.get("/health")
async def health_check():
    """Health check endpoint."""
    inference_service = InferenceService.get_instance()
    model_status = "available" if inference_service.is_model_available() else "unavailable"
    
    return {
        "status": "ok",
        "model_status": model_status,
        "model_error": inference_service.get_model_error() if not inference_service.is_model_available() else None,
    }
