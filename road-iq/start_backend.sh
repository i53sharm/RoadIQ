#!/bin/bash

# Start Backend Script
# Make sure you've set up the virtual environment and database first

cd "$(dirname "$0")/backend"

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "Virtual environment not found. Creating..."
    python3 -m venv venv
fi

# Activate virtual environment
source venv/bin/activate

# Install/update dependencies
echo "Installing dependencies..."
pip install -r requirements.txt

# Check if .env exists
if [ ! -f "../.env" ]; then
    echo "Warning: .env file not found. Please create it from env.example"
fi

# Run migrations
echo "Running database migrations..."
alembic upgrade head

# Start server
echo "Starting backend server on http://localhost:8000"
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
