import os
from typing import List, Dict, Optional, Tuple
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
            # Image size + RGB array for geometric / pavement filters
            try:
                with Image.open(image_path) as img:
                    rgb = img.convert("RGB")
                    img_w, img_h = rgb.size
                    img_arr = np.asarray(rgb)
            except Exception:
                img_w, img_h = 640, 640
                img_arr = None

            # Run YOLO with a low floor, then apply per-class + spatial filters.
            predict_floor = min(
                settings.CONF_THRESHOLD,
                settings.CRACK_CONF_THRESHOLD,
                settings.POTHOLE_CONF_THRESHOLD,
                0.2,
            )
            results = self._model.predict(
                image_path,
                conf=predict_floor,
                verbose=False,
            )

            detections = []
            class_thresholds = {
                "pothole": settings.POTHOLE_CONF_THRESHOLD,
                "crack": settings.CRACK_CONF_THRESHOLD,
            }

            if results and len(results) > 0:
                result = results[0]

                if result.boxes is not None:
                    boxes = result.boxes
                    for i in range(len(boxes)):
                        box = boxes.xyxy[i].cpu().numpy()
                        x1, y1, x2, y2 = float(box[0]), float(box[1]), float(box[2]), float(box[3])
                        conf = float(boxes.conf[i].cpu().numpy())
                        cls_id = int(boxes.cls[i].cpu().numpy())
                        label_raw = result.names[cls_id] if hasattr(result, "names") else f"class_{cls_id}"
                        label = self._map_label(label_raw)

                        if label not in self.STANDARD_LABELS:
                            continue

                        threshold = class_thresholds.get(label, settings.CONF_THRESHOLD)
                        if conf < threshold:
                            logger.info(
                                f"Filtered out {label} conf={conf:.3f} "
                                f"(below {label} threshold {threshold:.2f})"
                            )
                            continue

                        det = Detection(label, conf, x1, y1, x2, y2)
                        keep, reason = self._passes_road_filters(det, img_w, img_h, img_arr)
                        if keep:
                            detections.append(det)
                            logger.info(
                                f"Detection: {label} conf={conf:.3f} "
                                f"at [{x1:.1f}, {y1:.1f}, {x2:.1f}, {y2:.1f}]"
                            )
                        else:
                            logger.info(
                                f"Filtered out {label} conf={conf:.3f} "
                                f"at [{x1:.1f}, {y1:.1f}, {x2:.1f}, {y2:.1f}] ({reason})"
                            )

            if detections:
                conf_scores = [d.confidence for d in detections]
                logger.info(
                    f"Inference completed: {len(detections)} detections "
                    f"(confidences: {[f'{c:.3f}' for c in conf_scores]})"
                )
            else:
                logger.info("Inference completed: 0 detections after filters")
            return detections

        except Exception as e:
            logger.error(f"Inference error: {str(e)}")
            raise RuntimeError(f"Inference failed: {str(e)}")

    def _passes_road_filters(
        self,
        det: Detection,
        img_w: int,
        img_h: int,
        img_arr: Optional[np.ndarray] = None,
    ) -> Tuple[bool, str]:
        """
        Drop common Street View false positives:
        - Vehicles / foliage / sky (above road ROI)
        - Side yards / flower beds (outside center corridor)
        - Non-pavement colors (grass, flowers)
        - Huge boxes / tiny watermarks
        """
        if img_w <= 0 or img_h <= 0:
            return True, ""

        box_w = max(0.0, det.x2 - det.x1)
        box_h = max(0.0, det.y2 - det.y1)
        box_area = box_w * box_h
        img_area = float(img_w * img_h)
        area_ratio = box_area / img_area

        cx = (det.x1 + det.x2) / 2.0
        cy = (det.y1 + det.y2) / 2.0

        # Road surface is typically the lower-center portion of Street View frames
        if cy < settings.ROAD_ROI_TOP * img_h:
            return False, f"above road ROI (cy={cy / img_h:.2f})"

        # Keep detections on the roadway corridor (reject curb lawns / flower beds)
        left = settings.ROAD_ROI_LEFT * img_w
        right = settings.ROAD_ROI_RIGHT * img_w
        if cx < left or cx > right:
            return False, f"outside road corridor (cx={cx / img_w:.2f})"

        if area_ratio > settings.MAX_BOX_AREA_RATIO:
            return False, f"box too large ({area_ratio:.2%} of image)"

        if area_ratio < settings.MIN_BOX_AREA_RATIO:
            return False, f"box too small ({area_ratio:.2%} of image)"

        # Google Street View watermark sits in the bottom-right corner
        if cy > 0.88 * img_h and cx > 0.75 * img_w:
            return False, "watermark corner"

        # Extremely tall/wide boxes are rarely pavement defects
        if box_h > 0 and box_w / box_h > 8:
            return False, "extreme aspect ratio"
        if box_w > 0 and box_h / box_w > 8:
            return False, "extreme aspect ratio"

        if img_arr is not None:
            pavement_ok, color_reason = self._looks_like_pavement(det, img_arr)
            if not pavement_ok:
                return False, color_reason

        return True, ""

    def _looks_like_pavement(
        self, det: Detection, img_arr: np.ndarray
    ) -> Tuple[bool, str]:
        """Reject colorful vegetation / flower beds mistaken for damage."""
        h, w = img_arr.shape[:2]
        x1 = max(0, min(w - 1, int(det.x1)))
        y1 = max(0, min(h - 1, int(det.y1)))
        x2 = max(0, min(w, int(det.x2)))
        y2 = max(0, min(h, int(det.y2)))
        if x2 <= x1 + 1 or y2 <= y1 + 1:
            return False, "empty crop"

        crop = img_arr[y1:y2, x1:x2].astype(np.float32)
        if crop.size == 0:
            return False, "empty crop"

        r, g, b = crop[:, :, 0], crop[:, :, 1], crop[:, :, 2]
        mx = np.maximum(np.maximum(r, g), b)
        mn = np.minimum(np.minimum(r, g), b)
        sat = np.divide(mx - mn, mx, out=np.zeros_like(mx), where=mx > 1e-3)
        mean_sat = float(sat.mean())

        # Bright flowers / painted objects
        if mean_sat > 0.32:
            return False, f"too colorful for asphalt (sat={mean_sat:.2f})"

        # Grass / foliage dominance
        green_dom = float(((g > r * 1.08) & (g > b * 1.05)).mean())
        if green_dom > 0.35:
            return False, f"vegetation-like colors (green={green_dom:.2f})"

        # Strong red flower beds
        red_dom = float(((r > g * 1.15) & (r > b * 1.15)).mean())
        if red_dom > 0.25:
            return False, f"flower-like colors (red={red_dom:.2f})"

        return True, ""

    def _get_mock_detections(self, image_path: str) -> List[Detection]:
        """Generate mock detections for testing when model is not available."""
        try:
            img = Image.open(image_path)
            width, height = img.size
        except Exception:
            width, height = 640, 480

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
        label_lower = raw_label.lower().strip()

        if label_lower in self.LABEL_MAP:
            return self.LABEL_MAP[label_lower]

        if "pothole" in label_lower:
            return "pothole"
        elif "crack" in label_lower:
            return "crack"
        elif "patch" in label_lower or "repair" in label_lower:
            return "patch"
        elif "lane" in label_lower and ("fade" in label_lower or "marking" in label_lower):
            return "lane_fade"

        return label_lower
