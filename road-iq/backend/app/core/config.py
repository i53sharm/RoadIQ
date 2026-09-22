from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List
from pathlib import Path
import json

# Get the project root (two levels up from this file: backend/app/core/config.py)
PROJECT_ROOT = Path(__file__).parent.parent.parent.parent
ENV_FILE = PROJECT_ROOT / ".env"


class Settings(BaseSettings):
    DATABASE_URL: str = "postgresql+psycopg://vishalm@localhost:5432/road_iq"
    UPLOAD_DIR: str = "./backend/data/uploads"
    MODEL_PATH: str = "./models/yolov8.pt"  # Relative to backend directory
    # Store as string to avoid Pydantic's automatic JSON parsing
    CORS_ORIGINS: str = "http://localhost:5173,http://localhost:3000"
    CONF_THRESHOLD: float = 0.25
    CRACK_CONF_THRESHOLD: float = 0.30
    POTHOLE_CONF_THRESHOLD: float = 0.55
    # Keep detections whose center is in the lower portion of the frame (road surface)
    ROAD_ROI_TOP: float = 0.42
    # Horizontal corridor — reject curb lawns / flower beds on the sides
    ROAD_ROI_LEFT: float = 0.18
    ROAD_ROI_RIGHT: float = 0.82
    # Reject boxes larger than this fraction of the image (cars, hillsides, etc.)
    MAX_BOX_AREA_RATIO: float = 0.08
    # Reject tiny boxes (watermarks / noise)
    MIN_BOX_AREA_RATIO: float = 0.0015
    GOOGLE_MAPS_API_KEY: str = ""
    STREETVIEW_IMAGE_WIDTH: int = 640
    STREETVIEW_IMAGE_HEIGHT: int = 640
    USE_MOCK_INFERENCE: bool = False  # Set to True to use mock detections for testing

    model_config = SettingsConfigDict(
        env_file=str(ENV_FILE) if ENV_FILE.exists() else ".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",  # Ignore extra env vars like VITE_* (frontend-only)
    )

    def get_cors_origins(self) -> List[str]:
        """Parse CORS_ORIGINS string into a list."""
        if not self.CORS_ORIGINS:
            return ["http://localhost:5173", "http://localhost:3000"]
        # Try JSON first
        if self.CORS_ORIGINS.strip().startswith("[") and self.CORS_ORIGINS.strip().endswith("]"):
            try:
                return json.loads(self.CORS_ORIGINS)
            except json.JSONDecodeError:
                pass
        # Otherwise split by comma
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]


settings = Settings()
