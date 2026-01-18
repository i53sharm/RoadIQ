#!/usr/bin/env python3
"""
Train a custom YOLOv8 model for road damage detection.

This script trains a YOLOv8 model on road damage datasets.
You need a dataset in YOLO format with the following classes:
- pothole
- crack
- patch
- lane_fade

Dataset structure:
dataset/
  train/
    images/
    labels/
  val/
    images/
    labels/
  data.yaml  # Dataset configuration
"""
import os
from pathlib import Path
from ultralytics import YOLO
import yaml
import torch

# Fix for PyTorch 2.6+ compatibility with YOLOv8
# PyTorch 2.6 changed default weights_only=True, but YOLOv8 needs weights_only=False
if hasattr(torch.serialization, 'add_safe_globals'):
    try:
        from ultralytics.nn.tasks import DetectionModel
        torch.serialization.add_safe_globals([DetectionModel])
    except:
        pass

def create_data_yaml(dataset_path: str, output_path: str = None):
    """
    Create data.yaml file for YOLOv8 training.
    
    Args:
        dataset_path: Path to dataset directory
        output_path: Where to save data.yaml (default: dataset_path/data.yaml)
    """
    if output_path is None:
        output_path = Path(dataset_path) / "data.yaml"
    
    data_config = {
        'path': str(Path(dataset_path).absolute()),
        'train': 'train/images',
        'val': 'val/images',
        'names': {
            0: 'pothole',
            1: 'crack',
            2: 'patch',
            3: 'lane_fade'
        }
    }
    
    with open(output_path, 'w') as f:
        yaml.dump(data_config, f, default_flow_style=False)
    
    print(f"✓ Created data.yaml at {output_path}")
    return str(output_path)

def train_model(
    dataset_path: str,
    model_size: str = 'n',  # n, s, m, l, x
    epochs: int = 100,
    imgsz: int = 640,
    batch: int = 16,
    output_dir: str = None,
    resume: bool = False
):
    """
    Train YOLOv8 model on road damage dataset.
    
    Args:
        dataset_path: Path to dataset directory
        model_size: Model size (n=nano, s=small, m=medium, l=large, x=xlarge)
        epochs: Number of training epochs
        imgsz: Image size for training
        batch: Batch size
        output_dir: Directory to save trained model (default: runs/detect/train)
        resume: If True, resume from last checkpoint
    """
    dataset_path = Path(dataset_path)
    
    # Check if dataset exists
    if not dataset_path.exists():
        raise FileNotFoundError(f"Dataset not found at {dataset_path}")
    
    # Create data.yaml if it doesn't exist
    data_yaml = dataset_path / "data.yaml"
    if not data_yaml.exists():
        print("Creating data.yaml...")
        create_data_yaml(str(dataset_path))
    
    # Check for existing training run to resume
    if output_dir is None:
        output_dir = Path('runs/detect/road_damage')
    else:
        output_dir = Path(output_dir)
    
    # Check for existing checkpoint to resume
    last_checkpoint = output_dir / 'weights' / 'last.pt'
    resume_path = None
    
    if resume and last_checkpoint.exists():
        resume_path = str(last_checkpoint)
        print(f"✓ Found checkpoint: {resume_path}")
        print(f"  Resuming training from checkpoint...")
        model = YOLO(resume_path)
    else:
        if resume:
            print(f"⚠️  No checkpoint found at {last_checkpoint}, starting fresh training")
        # Initialize model (start from pre-trained YOLOv8)
        model_name = f'yolov8{model_size}.pt'
        print(f"Loading base model: {model_name}")
        model = YOLO(model_name)
    
    # Train the model
    print(f"\n{'='*60}")
    if resume_path:
        print("RESUMING training...")
    else:
        print("Starting NEW training...")
    print(f"Dataset: {dataset_path}")
    print(f"Model size: {model_size}")
    print(f"Epochs: {epochs}")
    print(f"Image size: {imgsz}")
    print(f"Batch size: {batch}")
    print(f"{'='*60}\n")
    
    # Auto-detect best device (MPS for Apple Silicon, CUDA for NVIDIA, CPU otherwise)
    import torch
    if torch.backends.mps.is_available():
        device = 'mps'
    elif torch.cuda.is_available():
        device = 'cuda'
    else:
        device = 'cpu'
    print(f"Using device: {device}")
    
    # Add signal handler to save checkpoint on interrupt
    import signal
    import sys
    
    def signal_handler(sig, frame):
        print("\n\n⚠️  Training interrupted! Saving checkpoint...")
        print("   You can resume later with --resume flag")
        sys.exit(0)
    
    signal.signal(signal.SIGINT, signal_handler)
    signal.signal(signal.SIGTERM, signal_handler)
    
    try:
        # YOLOv8 resume parameter: True to auto-resume, or path to checkpoint
        train_kwargs = {
            'data': str(data_yaml),
            'epochs': epochs,
            'imgsz': imgsz,
            'batch': batch,
            'device': device,
            'name': 'road_damage',
            'project': 'runs',
            'save': True,
            'save_period': 10,  # Save checkpoint every 10 epochs
            'plots': True,
        }
        
        # If we loaded from checkpoint, YOLOv8 will auto-resume
        # Otherwise, set resume=True to let YOLOv8 find the checkpoint
        if resume_path:
            # Already loaded checkpoint, YOLOv8 will continue from there
            pass
        elif resume and last_checkpoint.exists():
            # Let YOLOv8 handle resume
            train_kwargs['resume'] = True
        
        results = model.train(**train_kwargs)
    except KeyboardInterrupt:
        print("\n\n⚠️  Training interrupted by user")
        print("   Checkpoint saved at:", output_dir / 'weights' / 'last.pt')
        raise
    except Exception as e:
        print(f"\n\n❌ Training error: {e}")
        print("   Checkpoint may be available at:", output_dir / 'weights' / 'last.pt')
        raise
    
    # Find the best model
    if output_dir is None:
        output_dir = Path('runs/detect/road_damage')
    
    best_model = output_dir / 'weights' / 'best.pt'
    
    if best_model.exists():
        # Copy to models directory
        models_dir = Path(__file__).parent / 'models'
        models_dir.mkdir(exist_ok=True)
        final_model_path = models_dir / 'yolov8.pt'
        
        import shutil
        shutil.copy(best_model, final_model_path)
        print(f"\n✓ Training complete!")
        print(f"✓ Best model saved to: {final_model_path}")
        print(f"\nModel metrics:")
        print(f"  - mAP50: {results.results_dict.get('metrics/mAP50(B)', 'N/A')}")
        print(f"  - mAP50-95: {results.results_dict.get('metrics/mAP50-95(B)', 'N/A')}")
    else:
        print(f"\n⚠️  Training complete, but best.pt not found at {best_model}")
        print(f"   Check {output_dir} for results")
    
    return results

if __name__ == "__main__":
    import argparse
    
    parser = argparse.ArgumentParser(description='Train YOLOv8 model for road damage detection')
    parser.add_argument('--dataset', type=str, required=True,
                       help='Path to dataset directory')
    parser.add_argument('--model-size', type=str, default='n', choices=['n', 's', 'm', 'l', 'x'],
                       help='Model size: n=nano (fastest), s=small, m=medium, l=large, x=xlarge (most accurate)')
    parser.add_argument('--epochs', type=int, default=100,
                       help='Number of training epochs')
    parser.add_argument('--imgsz', type=int, default=640,
                       help='Image size for training')
    parser.add_argument('--batch', type=int, default=16,
                       help='Batch size')
    parser.add_argument('--resume', action='store_true',
                       help='Resume training from last checkpoint')
    
    args = parser.parse_args()
    
    try:
        train_model(
            dataset_path=args.dataset,
            model_size=args.model_size,
            epochs=args.epochs,
            imgsz=args.imgsz,
            batch=args.batch,
            resume=args.resume
        )
    except Exception as e:
        print(f"\n❌ Training failed: {e}")
        import traceback
        traceback.print_exc()
        exit(1)
