#!/usr/bin/env python3
"""Check and fix .env file for local development."""

import os
from pathlib import Path

# Get project root
project_root = Path(__file__).parent
env_file = project_root / ".env"

# Get username
username = os.getenv("USER", "vishalm")

# Correct values for local development
correct_env = f"""# Database - Updated for local development
DATABASE_URL=postgresql+psycopg://{username}@localhost:5432/road_iq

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
"""

print("🔍 Checking .env file...")
print(f"   Location: {env_file}")

if env_file.exists():
    current_content = env_file.read_text()
    if "db:5432" in current_content or "@db:" in current_content:
        print("❌ Found Docker hostname 'db' in .env file")
        print("✅ Fixing .env file...")
        env_file.write_text(correct_env)
        print("✅ .env file updated!")
    else:
        print("✅ .env file looks correct")
        # Still update it to ensure all paths are correct
        env_file.write_text(correct_env)
        print("✅ .env file refreshed with correct paths")
else:
    print("📝 Creating .env file...")
    env_file.write_text(correct_env)
    print("✅ .env file created!")

print(f"\n📋 Current DATABASE_URL: postgresql+psycopg://{username}@localhost:5432/road_iq")
print("\n💡 Next steps:")
print("   1. Make sure PostgreSQL is running: brew services start postgresql@15")
print("   2. Test connection: psql -d road_iq -c 'SELECT 1;'")
print("   3. Run migrations: cd backend && source venv/bin/activate && alembic upgrade head")
