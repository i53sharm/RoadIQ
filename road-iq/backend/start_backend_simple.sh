#!/bin/bash
# Simple backend startup script with error checking

cd "$(dirname "$0")"

echo "🔍 Checking setup..."
echo ""

# Activate venv
if [ ! -d "venv" ]; then
    echo "❌ Virtual environment not found!"
    exit 1
fi

source venv/bin/activate

# Check if model exists
if [ ! -f "models/yolov8.pt" ]; then
    echo "⚠️  WARNING: Model not found at models/yolov8.pt"
    echo "   The backend will start but inference won't work"
else
    echo "✓ Model found: models/yolov8.pt"
fi

# Kill any existing uvicorn processes
echo "🧹 Cleaning up old processes..."
pkill -9 -f uvicorn 2>/dev/null
sleep 2

# Check if port is free
if lsof -Pi :8000 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    echo "⚠️  Port 8000 is still in use. Trying to free it..."
    lsof -ti:8000 | xargs kill -9 2>/dev/null
    sleep 2
fi

echo ""
echo "🚀 Starting backend on http://localhost:8000"
echo "   Press Ctrl+C to stop"
echo ""

# Start backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
