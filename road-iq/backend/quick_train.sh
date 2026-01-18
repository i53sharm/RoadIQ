#!/bin/bash
# Quick training script with default settings (non-interactive)
# Usage: ./quick_train.sh [model-size] [epochs] [batch] [imgsz]

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# Default values
MODEL_SIZE=${1:-s}
EPOCHS=${2:-150}
BATCH=${3:-16}
IMGSZ=${4:-640}

echo "🚀 Quick Training Setup"
echo "======================"
echo ""

# Activate venv or create it
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
fi

source venv/bin/activate

# Install dependencies if needed
if ! python -c "import ultralytics" 2>/dev/null; then
    echo "Installing dependencies..."
    pip install --quiet --upgrade pip
    pip install --quiet -r requirements.txt
    pip install --quiet pyyaml
fi

# Merge datasets if needed
POTHOLE_DATASET="./datasets/Pothole.v1-raw.yolov8"
CRACK_DATASET="./datasets/Crack.v1-raw.yolov8"
MERGED_DATASET="./datasets/road_damage_combined"

if [ ! -d "$MERGED_DATASET" ]; then
    echo "Merging datasets..."
    python scripts/merge_datasets.py \
        --datasets "$POTHOLE_DATASET" "$CRACK_DATASET" \
        --output "$MERGED_DATASET"
fi

# Start training
echo ""
echo "Starting training with:"
echo "  Model: $MODEL_SIZE"
echo "  Epochs: $EPOCHS"
echo "  Batch: $BATCH"
echo "  Image size: $IMGSZ"
echo ""

python train_model.py \
    --dataset "$MERGED_DATASET" \
    --model-size "$MODEL_SIZE" \
    --epochs "$EPOCHS" \
    --batch "$BATCH" \
    --imgsz "$IMGSZ"

echo ""
echo "✅ Training complete! Model saved to: models/yolov8.pt"
