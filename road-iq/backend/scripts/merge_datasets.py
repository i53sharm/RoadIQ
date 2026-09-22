#!/usr/bin/env python3
"""
Merge multiple YOLO format datasets into one unified dataset.

This script combines datasets from different sources (e.g., separate pothole,
crack, patch, lane_fade datasets) into a single dataset with proper class mapping.

Usage:
    python scripts/merge_datasets.py \
        --datasets ./datasets/pothole_dataset ./datasets/crack_dataset \
        --output ./datasets/road_damage_combined \
        --class-mapping pothole:0 crack:1 patch:2 lane_fade:3
"""
import os
import shutil
import argparse
from pathlib import Path
from typing import Dict, List, Tuple
import yaml
import random

def get_class_mapping(dataset_path: Path) -> Dict[int, str]:
    """Read class mapping from dataset's data.yaml."""
    data_yaml = dataset_path / "data.yaml"
    if not data_yaml.exists():
        return {}
    
    with open(data_yaml, 'r') as f:
        data = yaml.safe_load(f)
    
    # Handle different YOLO format variations
    if 'names' in data:
        if isinstance(data['names'], dict):
            # Format: {0: 'pothole', 1: 'crack'}
            return {int(k): v for k, v in data['names'].items()}
        elif isinstance(data['names'], list):
            # Format: ['pothole', 'crack']
            return {i: name for i, name in enumerate(data['names'])}
    
    return {}

def map_class_id(old_id: int, source_mapping: Dict[int, str], target_mapping: Dict[str, int]) -> int:
    """Map a class ID from source dataset to target dataset."""
    class_name = source_mapping.get(old_id, '').lower()
    
    # Try exact match first
    if class_name in target_mapping:
        return target_mapping[class_name]
    
    # Try partial matches
    for target_name, target_id in target_mapping.items():
        if target_name in class_name or class_name in target_name:
            return target_id
    
    # Default: if it's pothole-related, map to pothole (0)
    if 'pothole' in class_name or 'hole' in class_name:
        return 0
    elif 'crack' in class_name:
        return 1
    elif 'patch' in class_name or 'repair' in class_name:
        return 2
    elif 'lane' in class_name or 'fade' in class_name or 'marking' in class_name:
        return 3
    
    # Unknown class - skip it (return -1 to indicate skip)
    return -1

def merge_datasets(
    dataset_paths: List[Path],
    output_path: Path,
    class_mapping: Dict[str, int],
    train_split: float = 0.8
):
    """
    Merge multiple YOLO datasets into one.
    
    Args:
        dataset_paths: List of paths to datasets to merge
        output_path: Where to save merged dataset
        class_mapping: Target class name -> class ID mapping
        train_split: Ratio of train/val split (default 0.8 = 80% train)
    """
    output_path.mkdir(parents=True, exist_ok=True)
    
    # Create directory structure
    (output_path / "train" / "images").mkdir(parents=True, exist_ok=True)
    (output_path / "train" / "labels").mkdir(parents=True, exist_ok=True)
    (output_path / "val" / "images").mkdir(parents=True, exist_ok=True)
    (output_path / "val" / "labels").mkdir(parents=True, exist_ok=True)
    
    all_images = []
    
    # Process each dataset
    for dataset_path in dataset_paths:
        if not dataset_path.exists():
            print(f"⚠️  Warning: Dataset not found: {dataset_path}")
            continue
        
        print(f"\n📦 Processing: {dataset_path.name}")
        
        # Get class mapping from source dataset
        source_mapping = get_class_mapping(dataset_path)
        print(f"   Source classes: {source_mapping}")
        
        # Process train and val splits
        for split in ['train', 'valid', 'val']:
            images_dir = dataset_path / split / "images"
            labels_dir = dataset_path / split / "labels"
            
            if not images_dir.exists():
                continue
            
            print(f"   Processing {split} split...")
            
            # Get all images
            image_files = list(images_dir.glob("*.jpg")) + list(images_dir.glob("*.png"))
            
            for img_file in image_files:
                label_file = labels_dir / (img_file.stem + ".txt")
                
                if not label_file.exists():
                    # Image without labels - skip
                    continue
                
                # Read and remap labels
                new_labels = []
                with open(label_file, 'r') as f:
                    for line in f:
                        line = line.strip()
                        if not line:
                            continue
                        
                        parts = line.split()
                        if len(parts) < 5:
                            continue
                        
                        old_class_id = int(parts[0])
                        coords = parts[1:]
                        
                        # Map class ID
                        new_class_id = map_class_id(old_class_id, source_mapping, class_mapping)
                        
                        if new_class_id == -1:
                            # Skip unknown classes
                            continue
                        
                        new_labels.append(f"{new_class_id} {' '.join(coords)}")
                
                if not new_labels:
                    # No valid labels after mapping - skip image
                    continue
                
                # Add to collection (will split later)
                all_images.append({
                    'image': img_file,
                    'labels': new_labels,
                    'source': dataset_path.name
                })
    
    print(f"\n✓ Found {len(all_images)} images with valid labels")
    
    # Shuffle and split
    random.shuffle(all_images)
    split_idx = int(len(all_images) * train_split)
    train_images = all_images[:split_idx]
    val_images = all_images[split_idx:]
    
    print(f"   Train: {len(train_images)} images")
    print(f"   Val: {len(val_images)} images")
    
    # Copy files
    def copy_split(images: List[dict], split_name: str):
        for idx, item in enumerate(images):
            # Generate unique filename to avoid conflicts
            new_name = f"{item['source']}_{idx:05d}{item['image'].suffix}"
            
            # Copy image
            dst_image = output_path / split_name / "images" / new_name
            shutil.copy(item['image'], dst_image)
            
            # Write labels (use same name but with .txt extension)
            label_name = Path(new_name).stem + ".txt"
            dst_label = output_path / split_name / "labels" / label_name
            with open(dst_label, 'w') as f:
                f.write('\n'.join(item['labels']))
    
    print("\n📋 Copying files...")
    copy_split(train_images, "train")
    copy_split(val_images, "val")
    
    # Create data.yaml
    data_config = {
        'path': str(output_path.absolute()),
        'train': 'train/images',
        'val': 'val/images',
        'names': {v: k for k, v in class_mapping.items()}
    }
    
    yaml_path = output_path / "data.yaml"
    with open(yaml_path, 'w') as f:
        yaml.dump(data_config, f, default_flow_style=False)
    
    print(f"\n✅ Merge complete!")
    print(f"   Output: {output_path}")
    print(f"   Train images: {len(train_images)}")
    print(f"   Val images: {len(val_images)}")
    print(f"   Classes: {list(class_mapping.keys())}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description='Merge multiple YOLO datasets')
    parser.add_argument('--datasets', nargs='+', required=True,
                       help='Paths to datasets to merge')
    parser.add_argument('--output', type=str, required=True,
                       help='Output directory for merged dataset')
    parser.add_argument('--class-mapping', nargs='+',
                       default=['pothole:0', 'crack:1', 'patch:2', 'lane_fade:3'],
                       help='Class name to ID mapping (format: name:id)')
    parser.add_argument('--train-split', type=float, default=0.8,
                       help='Train/val split ratio (default: 0.8)')
    
    args = parser.parse_args()
    
    # Parse class mapping
    class_mapping = {}
    for mapping in args.class_mapping:
        name, id_str = mapping.split(':')
        class_mapping[name] = int(id_str)
    
    # Convert paths
    dataset_paths = [Path(d) for d in args.datasets]
    output_path = Path(args.output)
    
    merge_datasets(dataset_paths, output_path, class_mapping, args.train_split)
