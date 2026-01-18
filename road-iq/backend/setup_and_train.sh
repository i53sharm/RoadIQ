#!/bin/bash
# Complete setup and training script for RoadIQ ML model
# This script: sets up environment, merges datasets, and starts training

set -e  # Exit on error

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "🚀 RoadIQ Model Training Setup"
echo "================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Step 1: Check Python
echo "📋 Step 1: Checking Python..."
if ! command -v python3 &> /dev/null; then
    echo -e "${RED}❌ Python 3 not found. Please install Python 3.11+${NC}"
    exit 1
fi
PYTHON_VERSION=$(python3 --version)
echo -e "${GREEN}✓${NC} Found: $PYTHON_VERSION"
echo ""

# Step 2: Create/activate virtual environment
echo "📋 Step 2: Setting up virtual environment..."
if [ ! -d "venv" ]; then
    echo "   Creating virtual environment..."
    python3 -m venv venv
    echo -e "${GREEN}✓${NC} Virtual environment created"
else
    echo -e "${GREEN}✓${NC} Virtual environment already exists"
fi

echo "   Activating virtual environment..."
source venv/bin/activate
echo -e "${GREEN}✓${NC} Virtual environment activated"
echo ""

# Step 3: Install dependencies
echo "📋 Step 3: Installing dependencies..."
echo "   Installing from requirements.txt..."
pip install --quiet --upgrade pip
pip install --quiet -r requirements.txt
echo "   Installing pyyaml (for merge script)..."
pip install --quiet pyyaml
echo -e "${GREEN}✓${NC} All dependencies installed"
echo ""

# Step 4: Check datasets
echo "📋 Step 4: Checking datasets..."
POTHOLE_DATASET="./datasets/Pothole.v1-raw.yolov8"
CRACK_DATASET="./datasets/Crack.v1-raw.yolov8"
MERGED_DATASET="./datasets/road_damage_combined"

if [ ! -d "$POTHOLE_DATASET" ]; then
    echo -e "${RED}❌ Pothole dataset not found at: $POTHOLE_DATASET${NC}"
    exit 1
fi
echo -e "${GREEN}✓${NC} Pothole dataset found"

if [ ! -d "$CRACK_DATASET" ]; then
    echo -e "${RED}❌ Crack dataset not found at: $CRACK_DATASET${NC}"
    exit 1
fi
echo -e "${GREEN}✓${NC} Crack dataset found"

# Count images
POTHOLE_TRAIN=$(find "$POTHOLE_DATASET/train/images" -name "*.jpg" -o -name "*.png" 2>/dev/null | wc -l | tr -d ' ')
POTHOLE_VAL=$(find "$POTHOLE_DATASET/valid/images" -name "*.jpg" -o -name "*.png" 2>/dev/null | wc -l | tr -d ' ')
CRACK_TRAIN=$(find "$CRACK_DATASET/train/images" -name "*.jpg" -o -name "*.png" 2>/dev/null | wc -l | tr -d ' ')
CRACK_VAL=$(find "$CRACK_DATASET/valid/images" -name "*.jpg" -o -name "*.png" 2>/dev/null | wc -l | tr -d ' ')

echo "   Pothole: $POTHOLE_TRAIN train, $POTHOLE_VAL valid images"
echo "   Crack: $CRACK_TRAIN train, $CRACK_VAL valid images"
echo ""

# Step 5: Merge datasets
echo "📋 Step 5: Merging datasets..."
if [ -d "$MERGED_DATASET" ]; then
    echo -e "${YELLOW}⚠️  Merged dataset already exists.${NC}"
    read -p "   Do you want to re-merge? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo "   Removing old merged dataset..."
        rm -rf "$MERGED_DATASET"
        echo "   Merging datasets..."
        python scripts/merge_datasets.py \
            --datasets "$POTHOLE_DATASET" "$CRACK_DATASET" \
            --output "$MERGED_DATASET"
        echo -e "${GREEN}✓${NC} Datasets merged"
    else
        echo -e "${GREEN}✓${NC} Using existing merged dataset"
    fi
else
    echo "   Merging datasets..."
    python scripts/merge_datasets.py \
        --datasets "$POTHOLE_DATASET" "$CRACK_DATASET" \
        --output "$MERGED_DATASET"
    echo -e "${GREEN}✓${NC} Datasets merged"
fi
echo ""

# Step 6: Verify merged dataset
echo "📋 Step 6: Verifying merged dataset..."
if [ ! -f "$MERGED_DATASET/data.yaml" ]; then
    echo -e "${RED}❌ Merged dataset data.yaml not found${NC}"
    exit 1
fi
MERGED_TRAIN=$(find "$MERGED_DATASET/train/images" -name "*.jpg" -o -name "*.png" 2>/dev/null | wc -l | tr -d ' ')
MERGED_VAL=$(find "$MERGED_DATASET/val/images" -name "*.jpg" -o -name "*.png" 2>/dev/null | wc -l | tr -d ' ')
echo -e "${GREEN}✓${NC} Merged dataset ready: $MERGED_TRAIN train, $MERGED_VAL valid images"
echo ""

# Step 7: Training configuration
echo "📋 Step 7: Training Configuration"
echo "   Model size options:"
echo "     n = nano (fastest, ~6MB, less accurate)"
echo "     s = small (good balance, ~22MB) ⭐ Recommended"
echo "     m = medium (better accuracy, ~52MB)"
echo "     l = large (high accuracy, ~87MB)"
echo "     x = xlarge (best, ~136MB, slowest)"
echo ""
read -p "   Enter model size [n/s/m/l/x] (default: s): " MODEL_SIZE
MODEL_SIZE=${MODEL_SIZE:-s}

read -p "   Enter number of epochs (default: 150): " EPOCHS
EPOCHS=${EPOCHS:-150}

read -p "   Enter batch size (default: 16): " BATCH
BATCH=${BATCH:-16}

read -p "   Enter image size (default: 640): " IMGSZ
IMGSZ=${IMGSZ:-640}

echo ""
echo -e "${YELLOW}📊 Training will start with:${NC}"
echo "   Dataset: $MERGED_DATASET"
echo "   Model size: $MODEL_SIZE"
echo "   Epochs: $EPOCHS"
echo "   Batch size: $BATCH"
echo "   Image size: $IMGSZ"
echo ""
read -p "   Start training? (Y/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Nn]$ ]]; then
    echo "   Training cancelled."
    exit 0
fi
echo ""

# Step 8: Start training
echo "📋 Step 8: Starting training..."
echo "   This may take 2-4 hours depending on your hardware..."
echo "   Training results will be saved to: runs/detect/road_damage/"
echo "   Best model will be saved to: models/yolov8.pt"
echo ""
echo -e "${GREEN}🚀 Starting training...${NC}"
echo ""

python train_model.py \
    --dataset "$MERGED_DATASET" \
    --model-size "$MODEL_SIZE" \
    --epochs "$EPOCHS" \
    --batch "$BATCH" \
    --imgsz "$IMGSZ"

echo ""
echo -e "${GREEN}✅ Training complete!${NC}"
echo ""
echo "Next steps:"
echo "1. Check training results in: runs/detect/road_damage/"
echo "2. Your trained model is at: models/yolov8.pt"
echo "3. Restart your backend to use the new model:"
echo "   uvicorn app.main:app --reload"
