#!/bin/bash
# Cleanup script to remove training artifacts before committing final model

set -e

cd "$(dirname "$0")"
SCRIPT_DIR=$(pwd)

echo "=========================================="
echo "🧹 CLEANUP TRAINING ARTIFACTS"
echo "=========================================="
echo ""
echo "This will delete:"
echo "  ✗ Training runs (runs/)"
echo "  ✗ Training logs (logs/)"
echo "  ✗ Dataset (datasets/)"
echo "  ✗ Intermediate model files (yolov8n.pt, yolov8s.pt, etc.)"
echo ""
echo "This will KEEP:"
echo "  ✓ Final trained model (models/yolov8.pt)"
echo ""

read -p "Are you sure you want to delete training artifacts? (yes/no): " -r
echo

if [[ ! $REPLY =~ ^[Yy][Ee][Ss]$ ]]; then
    echo "❌ Cleanup cancelled"
    exit 0
fi

# Check if final model exists
FINAL_MODEL="$SCRIPT_DIR/models/yolov8.pt"
if [ ! -f "$FINAL_MODEL" ]; then
    echo "⚠️  WARNING: Final model not found at $FINAL_MODEL"
    echo "   Make sure training completed and model was saved!"
    read -p "Continue anyway? (yes/no): " -r
    echo
    if [[ ! $REPLY =~ ^[Yy][Ee][Ss]$ ]]; then
        echo "❌ Cleanup cancelled"
        exit 0
    fi
fi

echo "🗑️  Deleting training artifacts..."

# Delete training runs
if [ -d "runs" ]; then
    echo "  Deleting runs/ directory..."
    rm -rf runs/
    echo "  ✓ Deleted runs/"
fi

# Delete logs
if [ -d "logs" ]; then
    echo "  Deleting logs/ directory..."
    rm -rf logs/
    echo "  ✓ Deleted logs/"
fi

# Delete dataset
if [ -d "datasets" ]; then
    echo "  Deleting datasets/ directory..."
    rm -rf datasets/
    echo "  ✓ Deleted datasets/"
fi

# Delete intermediate model files (keep only final model)
echo "  Cleaning up intermediate model files..."
find . -maxdepth 1 -name "yolov8*.pt" -not -name "yolov8.pt" -delete 2>/dev/null || true
echo "  ✓ Cleaned intermediate models"

# Verify final model still exists
if [ -f "$FINAL_MODEL" ]; then
    MODEL_SIZE=$(du -h "$FINAL_MODEL" | cut -f1)
    echo ""
    echo "✅ Cleanup complete!"
    echo ""
    echo "Final model preserved:"
    echo "  Location: $FINAL_MODEL"
    echo "  Size: $MODEL_SIZE"
    echo ""
    echo "📝 Next steps:"
    echo "  1. Verify the model works: python -c 'from ultralytics import YOLO; YOLO(\"models/yolov8.pt\")'"
    echo "  2. Commit the final model: git add models/yolov8.pt && git commit -m 'Add trained model'"
    echo "  3. Push to repository"
else
    echo ""
    echo "❌ ERROR: Final model not found after cleanup!"
    echo "   This shouldn't happen. Check if model was saved correctly."
    exit 1
fi
