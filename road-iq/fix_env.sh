#!/bin/bash

# Fix .env file for local development

cd "$(dirname "$0")"

# Get current username
USERNAME=$(whoami)

# Create/update .env file
cat > .env << EOF
# Database - Updated for local development
DATABASE_URL=postgresql+psycopg://${USERNAME}@localhost:5432/road_iq

# File Storage - Local paths
UPLOAD_DIR=./backend/data/uploads

# ML Model - Local path
MODEL_PATH=./backend/models/yolov8.pt

# CORS
CORS_ORIGINS=http://localhost:5173,http://localhost:3000

# ML Inference
CONF_THRESHOLD=0.25

# Google Maps (for frontend)
# VITE_GOOGLE_MAPS_API_KEY=your_api_key_here
EOF

echo "✅ .env file updated for local development"
echo "📝 DATABASE_URL set to: postgresql+psycopg://${USERNAME}@localhost:5432/road_iq"
echo ""
echo "⚠️  Note: If your PostgreSQL requires a password, you may need to:"
echo "   1. Set up a .pgpass file, or"
echo "   2. Update DATABASE_URL to include password"
