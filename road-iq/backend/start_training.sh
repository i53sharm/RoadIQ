#!/bin/bash
# Robust training launcher that prevents training from stopping

set -e  # Exit on error

cd "$(dirname "$0")"
SCRIPT_DIR=$(pwd)

# Activate virtual environment
if [ ! -d "venv" ]; then
    echo "❌ Virtual environment not found. Run: python3 -m venv venv && source venv/bin/activate && pip install -r requirements.txt"
    exit 1
fi

source venv/bin/activate

# Check if training is already running
if pgrep -f "train_model.py" > /dev/null; then
    echo "⚠️  Training is already running!"
    echo "   PID: $(pgrep -f 'train_model.py')"
    echo "   To stop: pkill -f train_model.py"
    exit 1
fi

# Default parameters (reduced batch size for GPU memory)
DATASET="${DATASET:-./datasets/road_damage_yolo}"
MODEL_SIZE="${MODEL_SIZE:-s}"
EPOCHS="${EPOCHS:-100}"
BATCH="${BATCH:-4}"  # Reduced from 16 to 4 to prevent MPS OOM
IMGSZ="${IMGSZ:-640}"

# Check for existing checkpoint
CHECKPOINT="$SCRIPT_DIR/runs/detect/road_damage/weights/last.pt"
RESUME_FLAG=""
if [ -f "$CHECKPOINT" ]; then
    echo "✓ Found existing checkpoint: $CHECKPOINT"
    read -p "Resume from checkpoint? (y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        RESUME_FLAG="--resume"
        echo "✓ Will resume from checkpoint"
    else
        echo "✓ Starting fresh training"
    fi
fi

# Create log directory
LOG_DIR="$SCRIPT_DIR/logs"
mkdir -p "$LOG_DIR"
LOG_FILE="$LOG_DIR/training_$(date +%Y%m%d_%H%M%S).log"

echo "=========================================="
echo "🚀 Starting Robust Training"
echo "=========================================="
echo "Dataset: $DATASET"
echo "Model size: $MODEL_SIZE"
echo "Epochs: $EPOCHS"
echo "Batch: $BATCH"
echo "Image size: $IMGSZ"
echo "Log file: $LOG_FILE"
echo "=========================================="
echo ""

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "⚠️  Training process stopped"
    echo "   Checkpoint saved at: $CHECKPOINT"
    echo "   Log saved at: $LOG_FILE"
    echo ""
    echo "💡 To resume: ./start_training.sh (it will auto-detect checkpoint)"
}

trap cleanup EXIT INT TERM

# Start training with nohup to persist even if terminal closes
# Use setsid to create new session
nohup python3 train_model.py \
    --dataset "$DATASET" \
    --model-size "$MODEL_SIZE" \
    --epochs "$EPOCHS" \
    --batch "$BATCH" \
    --imgsz "$IMGSZ" \
    $RESUME_FLAG \
    > "$LOG_FILE" 2>&1 &

TRAIN_PID=$!

echo "✓ Training started (PID: $TRAIN_PID)"
echo "✓ Logging to: $LOG_FILE"
echo ""
echo "📊 Monitor progress:"
echo "   tail -f $LOG_FILE"
echo ""
echo "🛑 To stop training:"
echo "   kill $TRAIN_PID"
echo "   (or: pkill -f train_model.py)"
echo ""
echo "💡 Training will continue even if you close this terminal!"
echo ""

# Wait for process and show initial output
sleep 3
if ps -p $TRAIN_PID > /dev/null; then
    echo "--- Initial output (last 20 lines) ---"
    tail -20 "$LOG_FILE" 2>/dev/null || echo "(log file not ready yet)"
    echo ""
    echo "Training is running in background..."
    echo "Use 'tail -f $LOG_FILE' to monitor"
else
    echo "❌ Training failed to start!"
    echo "Check log: $LOG_FILE"
    tail -50 "$LOG_FILE"
    exit 1
fi
