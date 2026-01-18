#!/bin/bash
# Training script that saves checkpoints and can resume
# This will keep running even if you close the terminal (but NOT if laptop turns off)

set -e

cd "$(dirname "$0")"

# Activate venv
if [ ! -d "venv" ]; then
    echo "❌ Virtual environment not found. Creating..."
    python3 -m venv venv
    source venv/bin/activate
    pip install --upgrade pip
    pip install -r requirements.txt
    pip install pyyaml
else
    source venv/bin/activate
    # Ensure all dependencies are installed
    if ! python -c "import yaml" 2>/dev/null; then
        echo "Installing pyyaml..."
        pip install pyyaml
    fi
    if ! python -c "import ultralytics" 2>/dev/null; then
        echo "Installing training dependencies..."
        # Install ultralytics and core dependencies (skip database packages for training)
        pip install ultralytics==8.1.0 torch torchvision pyyaml
    fi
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

# Check for existing checkpoint
CHECKPOINT="./runs/detect/road_damage/weights/last.pt"
RESUME_FLAG=""
if [ -f "$CHECKPOINT" ]; then
    echo "✓ Found checkpoint from previous training"
    echo "  Location: $CHECKPOINT"
    read -p "Resume from checkpoint? (Y/n): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Nn]$ ]]; then
        RESUME_FLAG="--resume"
        echo "✓ Will resume from checkpoint"
    else
        echo "✓ Starting fresh training"
    fi
fi

# Training parameters
MODEL_SIZE=${1:-s}
EPOCHS=${2:-150}
BATCH=${3:-16}
IMGSZ=${4:-640}

echo ""
echo "🚀 Starting Training"
echo "==================="
echo "Dataset: $MERGED_DATASET"
echo "Model size: $MODEL_SIZE"
echo "Epochs: $EPOCHS"
echo "Batch size: $BATCH"
echo "Image size: $IMGSZ"
echo ""
echo "💡 IMPORTANT:"
echo "   - Checkpoints saved every 10 epochs"
echo "   - You can close this terminal (training continues)"
echo "   - BUT: Turning off laptop will stop training"
echo "   - To resume: Run this script again with --resume"
echo ""

# Start training (will save checkpoints automatically)
python train_model.py \
    --dataset "$MERGED_DATASET" \
    --model-size "$MODEL_SIZE" \
    --epochs "$EPOCHS" \
    --batch "$BATCH" \
    --imgsz "$IMGSZ" \
    $RESUME_FLAG

echo ""
echo "✅ Training complete!"
echo "   Model saved to: models/yolov8.pt"
