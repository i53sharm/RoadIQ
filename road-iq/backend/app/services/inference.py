import os
from typing import List, Dict, Optional
from pathlib import Path
from PIL import Image
import numpy as np
from app.core.config import settings
from app.core.logging import logger


class Detection:
    """Detection result from ML model."""
    def __init__(self, label: str, confidence: float, x1: float, y1: float, x2: float, y2: float):
        self.label = label
        self.confidence = confidence
        self.x1 = x1
        self.y1 = y1
        self.x2 = x2
        self.y2 = y2


class InferenceService:
    """Service for running ML inference on road images."""
    
    _instance: Optional["InferenceService"] = None
    _model = None
    _model_loaded = False
    _model_error: Optional[str] = None

    # Label mapping: map model outputs to our standard labels
    LABEL_MAP = {
        "pothole": "pothole",
        "crack": "crack",
        "patch": "patch",
        "lane_fade": "lane_fade",
        "lane_fading": "lane_fade",
        "faded_lane": "lane_fade",
        # Add more mappings as needed
    }

    STANDARD_LABELS = {"pothole", "crack"}  # Only pothole and crack were trained

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance

    @classmethod
    def get_instance(cls) -> "InferenceService":
        """Get singleton instance."""
        if cls._instance is None:
            cls._instance = cls()
            cls._instance._load_model()
        return cls._instance

    def _load_model(self):
        """Load YOLOv8 model."""
        # Check if mock mode is enabled
        if settings.USE_MOCK_INFERENCE:
            self._model_loaded = True
            logger.info("Mock inference mode enabled - using sample detections")
            return
        
        # Resolve model path relative to backend directory
        model_path = Path(settings.MODEL_PATH)
        if not model_path.is_absolute():
            # If relative, resolve from backend directory (where this file is)
            backend_dir = Path(__file__).parent.parent.parent
            model_path = (backend_dir / model_path).resolve()
        
        if not model_path.exists():
            self._model_error = f"Model not found at {model_path}. Please download or train a YOLOv8 model and place it at this path."
            logger.error(self._model_error)
            self._model_loaded = False
            return

        try:
            from ultralytics import YOLO
            self._model = YOLO(str(model_path))
            self._model_loaded = True
            logger.info(f"Model loaded successfully from {model_path}")
        except Exception as e:
            self._model_error = f"Failed to load model: {str(e)}"
            logger.error(self._model_error)
            self._model_loaded = False

    def is_model_available(self) -> bool:
        """Check if model is loaded and available."""
        return self._model_loaded

    def get_model_error(self) -> Optional[str]:
        """Get error message if model failed to load."""
        return self._model_error

    def run_inference(self, image_path: str) -> List[Detection]:
        """
        Run inference on an image.
        
        Args:
            image_path: Path to image file
            
        Returns:
            List of Detection objects
        """
        if not self._model_loaded:
            raise RuntimeError(
                self._model_error or "Model not loaded. Please check MODEL_PATH configuration."
            )

        # Mock mode: return sample detections for testing
        if settings.USE_MOCK_INFERENCE:
            return self._get_mock_detections(image_path)

        try:
            # Run inference
            results = self._model.predict(
                image_path,
                conf=settings.CONF_THRESHOLD,
                verbose=False
            )
            
            detections = []
            
            if results and len(results) > 0:
                result = results[0]
                
                # Get boxes
                if result.boxes is not None:
                    boxes = result.boxes
                    for i in range(len(boxes)):
                        # Get box coordinates (in pixel space)
                        box = boxes.xyxy[i].cpu().numpy()
                        x1, y1, x2, y2 = float(box[0]), float(box[1]), float(box[2]), float(box[3])
                        
                        # Get confidence
                        conf = float(boxes.conf[i].cpu().numpy())
                        
                        # Get class label
                        cls_id = int(boxes.cls[i].cpu().numpy())
                        label_raw = result.names[cls_id] if hasattr(result, 'names') else f"class_{cls_id}"
                        
                        # Map to standard label
                        label = self._map_label(label_raw)
                        
                        # Only include if it's one of our standard labels
                        if label in self.STANDARD_LABELS:
                            # Double-check confidence threshold (YOLO should already filter, but be extra safe)
                            if conf >= settings.CONF_THRESHOLD:
                                detections.append(Detection(label, conf, x1, y1, x2, y2))
                                logger.info(f"Detection: {label} with confidence {conf:.3f} at [{x1:.1f}, {y1:.1f}, {x2:.1f}, {y2:.1f}]")
                            else:
                                logger.warning(f"Filtered out {label} detection with confidence {conf:.3f} (below threshold {settings.CONF_THRESHOLD})")
            
            if detections:
                conf_scores = [d.confidence for d in detections]
                logger.info(f"Inference completed: {len(detections)} detections found (confidences: {[f'{c:.3f}' for c in conf_scores]}, threshold: {settings.CONF_THRESHOLD})")
            else:
                logger.info(f"Inference completed: 0 detections found (threshold: {settings.CONF_THRESHOLD})")
            return detections
            
        except Exception as e:
            logger.error(f"Inference error: {str(e)}")
            raise RuntimeError(f"Inference failed: {str(e)}")
    
    def _get_mock_detections(self, image_path: str) -> List[Detection]:
        """Generate mock detections for testing when model is not available."""
        from PIL import Image
        
        # Get image dimensions
        try:
            img = Image.open(image_path)
            width, height = img.size
        except:
            width, height = 640, 480
        
        # Generate sample detections (simulating a pothole in the center)
        detections = [
            Detection(
                label="pothole",
                confidence=0.85,
                x1=width * 0.3,
                y1=height * 0.4,
                x2=width * 0.6,
                y2=height * 0.7,
            ),
            Detection(
                label="crack",
                confidence=0.72,
                x1=width * 0.1,
                y1=height * 0.5,
                x2=width * 0.25,
                y2=height * 0.8,
            ),
        ]
        
        logger.info(f"Mock inference: {len(detections)} sample detections generated")
        return detections

    def _map_label(self, raw_label: str) -> str:
        """Map raw model label to standard label."""
        # Normalize label
        label_lower = raw_label.lower().strip()
        
        # Check direct mapping
        if label_lower in self.LABEL_MAP:
            return self.LABEL_MAP[label_lower]
        
        # Check if it contains keywords
        if "pothole" in label_lower:
            return "pothole"
        elif "crack" in label_lower:
            return "crack"
        elif "patch" in label_lower or "repair" in label_lower:
            return "patch"
        elif "lane" in label_lower and ("fade" in label_lower or "marking" in label_lower):
            return "lane_fade"
        
        # Default: return as-is (will be filtered out if not in STANDARD_LABELS)
        return label_lower
