import os
import uuid
from pathlib import Path
from typing import Tuple
from PIL import Image
from app.core.config import settings
from app.core.logging import logger


class StorageService:
    """Service for handling file storage operations."""

    @staticmethod
    def ensure_upload_dir() -> Path:
        """Ensure upload directory exists."""
        upload_dir = Path(settings.UPLOAD_DIR)
        upload_dir.mkdir(parents=True, exist_ok=True)
        return upload_dir

    @staticmethod
    def save_image(file_content: bytes, original_filename: str) -> Tuple[str, int, int]:
        """
        Save uploaded image and return path and dimensions.
        
        Returns:
            Tuple of (relative_path, width, height)
        """
        upload_dir = StorageService.ensure_upload_dir()
        
        # Generate unique filename
        file_ext = Path(original_filename).suffix
        unique_filename = f"{uuid.uuid4()}{file_ext}"
        file_path = upload_dir / unique_filename
        
        # Save file
        with open(file_path, "wb") as f:
            f.write(file_content)
        
        # Get image dimensions
        img = Image.open(file_path)
        width, height = img.size
        
        # Return relative path from upload_dir
        relative_path = str(file_path)
        
        logger.info(f"Saved image: {relative_path} ({width}x{height})")
        return relative_path, width, height

    @staticmethod
    def get_image_path(image_path: str) -> Path:
        """Get full path to image file."""
        return Path(image_path)

    @staticmethod
    def read_image_bytes(image_path: str) -> bytes:
        """Read image file as bytes."""
        path = StorageService.get_image_path(image_path)
        if not path.exists():
            raise FileNotFoundError(f"Image not found: {image_path}")
        with open(path, "rb") as f:
            return f.read()
    
    @staticmethod
    def delete_image(image_path: str) -> bool:
        """
        Delete image file from storage.
        
        Returns:
            True if file was deleted, False if file didn't exist
        """
        path = StorageService.get_image_path(image_path)
        if path.exists():
            try:
                path.unlink()
                logger.info(f"Deleted image file: {image_path}")
                return True
            except Exception as e:
                logger.error(f"Failed to delete image file {image_path}: {str(e)}")
                raise
        else:
            logger.warning(f"Image file not found for deletion: {image_path}")
            return False