#!/bin/bash
# Reorganize Roboflow dataset to proper YOLO structure

SOURCE="datasets/road_damage_yolo/train/images/Pothole.v1-raw.yolov8"
DEST="datasets/road_damage_yolo"

echo "Reorganizing dataset..."

# Move train images
if [ -d "$SOURCE/train/images" ]; then
    echo "Moving train images..."
    mv "$SOURCE/train/images"/* "$DEST/train/images/" 2>/dev/null
    echo "Moving train labels..."
    mv "$SOURCE/train/labels"/* "$DEST/train/labels/" 2>/dev/null
fi

# Move valid images (as validation set)
if [ -d "$SOURCE/valid/images" ]; then
    echo "Moving validation images..."
    mv "$SOURCE/valid/images"/* "$DEST/val/images/" 2>/dev/null
    echo "Moving validation labels..."
    mv "$SOURCE/valid/labels"/* "$DEST/val/labels/" 2>/dev/null
fi

# Copy data.yaml if it exists
if [ -f "$SOURCE/data.yaml" ]; then
    echo "Copying data.yaml..."
    cp "$SOURCE/data.yaml" "$DEST/data.yaml"
fi

echo "✓ Dataset reorganized!"
