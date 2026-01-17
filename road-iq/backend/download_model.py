#!/usr/bin/env python3
"""
Download YOLOv8 model for RoadIQ.
This downloads a pre-trained YOLOv8 model (yolov8n.pt) which is a general-purpose model.
For production, you should train a custom model on road damage datasets.
"""
import os
from pathlib import Path
from ultralytics import YOLO

def download_model():
    """Download YOLOv8n model."""
    # Create models directory if it doesn't exist
    models_dir = Path(__file__).parent / "models"
    models_dir.mkdir(exist_ok=True)
    
    model_path = models_dir / "yolov8.pt"
    
    if model_path.exists():
        print(f"Model already exists at {model_path}")
        return
    
    print("Downloading YOLOv8n model...")
    print("Note: This is a general-purpose model. For road damage detection,")
    print("you should train a custom model on road damage datasets.")
    
    try:
        # Download YOLOv8n (nano) - smallest and fastest
        model = YOLO('yolov8n.pt')
        
        # Save to our models directory
        import shutil
        shutil.copy('yolov8n.pt', str(model_path))
        
        print(f"✓ Model downloaded successfully to {model_path}")
        print("\n⚠️  IMPORTANT: This is a general-purpose YOLOv8 model.")
        print("   It will NOT detect road damage (potholes, cracks, etc.) accurately.")
        print("   For production use, train a custom model on road damage datasets.")
        print("\n   The system will run, but detections may not be accurate.")
        
    except Exception as e:
        print(f"Error downloading model: {e}")
        print("\nAlternative: You can manually download yolov8n.pt from:")
        print("https://github.com/ultralytics/assets/releases/download/v0.0.0/yolov8n.pt")
        print(f"and place it at: {model_path}")
        raise

if __name__ == "__main__":
    download_model()
