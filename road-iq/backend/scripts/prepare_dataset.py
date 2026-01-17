#!/usr/bin/env python3
"""
Helper script to prepare datasets for YOLO training.
This script can help convert datasets from other formats or download public datasets.
"""
import os
import json
import shutil
from pathlib import Path
from typing import List, Tuple
import argparse

def create_yolo_structure(output_dir: str):
    """Create YOLO dataset directory structure."""
    output = Path(output_dir)
    (output / "train" / "images").mkdir(parents=True, exist_ok=True)
    (output / "train" / "labels").mkdir(parents=True, exist_ok=True)
    (output / "val" / "images").mkdir(parents=True, exist_ok=True)
    (output / "val" / "labels").mkdir(parents=True, exist_ok=True)
    print(f"✓ Created dataset structure at {output}")

def create_data_yaml(dataset_path: str):
    """Create data.yaml file for YOLOv8."""
    import yaml
    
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
    
    yaml_path = Path(dataset_path) / "data.yaml"
    with open(yaml_path, 'w') as f:
        yaml.dump(data_config, f, default_flow_style=False)
    
    print(f"✓ Created data.yaml at {yaml_path}")

def convert_coco_to_yolo(coco_json: str, images_dir: str, output_dir: str, split_ratio: float = 0.8):
    """
    Convert COCO format dataset to YOLO format.
    
    Args:
        coco_json: Path to COCO annotations JSON file
        images_dir: Directory containing images
        output_dir: Output directory for YOLO dataset
        split_ratio: Train/val split ratio (default 0.8 = 80% train)
    """
    import random
    
    # Load COCO annotations
    with open(coco_json, 'r') as f:
        coco_data = json.load(f)
    
    # Create output structure
    create_yolo_structure(output_dir)
    
    # Map COCO category IDs to our class IDs
    # You may need to adjust this based on your dataset
    category_map = {}  # Will be populated from COCO categories
    
    # Build category mapping
    for cat in coco_data.get('categories', []):
        cat_name = cat['name'].lower()
        if 'pothole' in cat_name:
            category_map[cat['id']] = 0
        elif 'crack' in cat_name:
            category_map[cat['id']] = 1
        elif 'patch' in cat_name or 'repair' in cat_name:
            category_map[cat['id']] = 2
        elif 'lane' in cat_name and ('fade' in cat_name or 'marking' in cat_name):
            category_map[cat['id']] = 3
        else:
            # Skip unknown categories
            continue
    
    # Group annotations by image
    image_annotations = {}
    for ann in coco_data.get('annotations', []):
        image_id = ann['image_id']
        if image_id not in image_annotations:
            image_annotations[image_id] = []
        image_annotations[image_id].append(ann)
    
    # Get image info
    images_info = {img['id']: img for img in coco_data.get('images', [])}
    
    # Split into train/val
    all_images = list(images_info.keys())
    random.shuffle(all_images)
    split_idx = int(len(all_images) * split_ratio)
    train_images = set(all_images[:split_idx])
    val_images = set(all_images[split_idx:])
    
    # Process images
    for image_id, image_info in images_info.items():
        is_train = image_id in train_images
        split = 'train' if is_train else 'val'
        
        # Copy image
        src_image = Path(images_dir) / image_info['file_name']
        dst_image = Path(output_dir) / split / "images" / image_info['file_name']
        if src_image.exists():
            shutil.copy(src_image, dst_image)
        
        # Create label file
        label_file = Path(output_dir) / split / "labels" / (Path(image_info['file_name']).stem + '.txt')
        width = image_info['width']
        height = image_info['height']
        
        with open(label_file, 'w') as f:
            for ann in image_annotations.get(image_id, []):
                cat_id = category_map.get(ann['category_id'])
                if cat_id is None:
                    continue
                
                # Convert COCO bbox [x, y, width, height] to YOLO [center_x, center_y, width, height]
                x, y, w, h = ann['bbox']
                center_x = (x + w / 2) / width
                center_y = (y + h / 2) / height
                norm_w = w / width
                norm_h = h / height
                
                f.write(f"{cat_id} {center_x} {center_y} {norm_w} {norm_h}\n")
    
    # Create data.yaml
    create_data_yaml(output_dir)
    print(f"✓ Converted {len(train_images)} train and {len(val_images)} val images")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description='Prepare dataset for YOLO training')
    parser.add_argument('--format', type=str, choices=['coco', 'structure'], required=True,
                       help='Dataset format: coco or structure (just create directories)')
    parser.add_argument('--coco-json', type=str,
                       help='Path to COCO annotations JSON (for coco format)')
    parser.add_argument('--images-dir', type=str,
                       help='Directory containing images (for coco format)')
    parser.add_argument('--output', type=str, required=True,
                       help='Output directory for YOLO dataset')
    parser.add_argument('--split', type=float, default=0.8,
                       help='Train/val split ratio (default: 0.8)')
    
    args = parser.parse_args()
    
    if args.format == 'structure':
        create_yolo_structure(args.output)
        create_data_yaml(args.output)
    elif args.format == 'coco':
        if not args.coco_json or not args.images_dir:
            print("Error: --coco-json and --images-dir required for COCO format")
            exit(1)
        convert_coco_to_yolo(args.coco_json, args.images_dir, args.output, args.split)
