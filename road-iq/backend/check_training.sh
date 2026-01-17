#!/bin/bash
# Quick script to check training status

cd "$(dirname "$0")"

echo "=========================================="
echo "📊 TRAINING STATUS CHECK"
echo "=========================================="

# Check if process is running
if pgrep -f "train_model.py" > /dev/null; then
    PID=$(pgrep -f "train_model.py")
    echo "✓ Training is RUNNING (PID: $PID)"
    
    # Get process info
    ps -p $PID -o %cpu,%mem,etime,command | tail -1
    
    # Find latest log
    LATEST_LOG=$(ls -t logs/training_*.log 2>/dev/null | head -1)
    if [ -n "$LATEST_LOG" ]; then
        echo ""
        echo "📝 Latest log: $LATEST_LOG"
        echo "--- Last 15 lines ---"
        tail -15 "$LATEST_LOG"
        
        # Check for epoch progress
        if grep -q "Epoch" "$LATEST_LOG"; then
            echo ""
            echo "📈 Progress:"
            grep "Epoch" "$LATEST_LOG" | tail -1
        fi
    fi
else
    echo "✗ Training is NOT running"
    
    # Check for checkpoint
    CHECKPOINT="runs/detect/road_damage/weights/last.pt"
    if [ -f "$CHECKPOINT" ]; then
        echo ""
        echo "✓ Checkpoint found: $CHECKPOINT"
        echo "   You can resume with: ./start_training.sh"
    fi
fi

echo ""
echo "=========================================="
echo "💡 Commands:"
echo "   Monitor: tail -f logs/training_*.log"
echo "   Stop:    pkill -f train_model.py"
echo "   Resume:  ./start_training.sh"
echo "=========================================="
