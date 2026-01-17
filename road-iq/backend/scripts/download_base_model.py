#!/usr/bin/env python3
"""
Download base YOLOv8 model for training.
This downloads yolov8n.pt which can be used as a starting point for training.
"""
from pathlib import Path
from ultralytics import YOLO

def download_base_model():
    """Download YOLOv8n base model."""
    models_dir = Path(__file__).parent.parent / "models"
    models_dir.mkdir(exist_ok=True)
    
    model_path = models_dir / "yolov8n_base.pt"
    
    if model_path.exists():
        print(f"Base model already exists at {model_path}")
        return str(model_path)
    
    print("Downloading YOLOv8n base model...")
    try:
        model = YOLO('yolov8n.pt')
        import shutil
        shutil.copy('yolov8n.pt', str(model_path))
        print(f"✓ Base model downloaded to {model_path}")
        return str(model_path)
    except Exception as e:
        print(f"Error: {e}")
        raise

if __name__ == "__main__":
    download_base_model()
