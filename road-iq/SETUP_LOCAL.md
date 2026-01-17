# Local Development Setup (Without Docker)

This guide will help you set up RoadIQ to run locally without Docker.

## Prerequisites

1. **Python 3.11+** - Check with `python3 --version`
2. **Node.js 18+** - Check with `node --version`
3. **PostgreSQL** - Install from https://www.postgresql.org/download/ or use Homebrew:
   ```bash
   brew install postgresql@15
   brew services start postgresql@15
   ```

## Step 1: Navigate to Project Directory

```bash
cd /Users/vishalm/Desktop/RoadIQ/road-iq
```

## Step 2: Set Up Backend

1. **Create virtual environment:**
   ```bash
   cd backend
   python3 -m venv venv
   source venv/bin/activate
   ```

2. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Set up environment variables:**
   ```bash
   cd ..
   cp env.example .env
   ```

4. **Edit `.env` file:**
   - Change `DATABASE_URL` to point to your local PostgreSQL:
     ```
     DATABASE_URL=postgresql+psycopg://postgres:postgres@localhost:5432/road_iq
     ```
   - Change `UPLOAD_DIR` to a local path:
     ```
     UPLOAD_DIR=./backend/data/uploads
     ```
   - Change `MODEL_PATH` to a local path:
     ```
     MODEL_PATH=./backend/models/yolov8.pt
     ```
   - Update `CORS_ORIGINS`:
     ```
     CORS_ORIGINS=http://localhost:5173
     ```

5. **Create PostgreSQL database:**
   ```bash
   createdb road_iq
   # Or if using a different user:
   # psql -U postgres -c "CREATE DATABASE road_iq;"
   ```

6. **Run migrations:**
   ```bash
   cd backend
   alembic upgrade head
   ```

7. **Start backend server:**
   ```bash
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

   The backend will be available at http://localhost:8000

## Step 3: Set Up Frontend

1. **Navigate to frontend directory:**
   ```bash
   cd ../frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create `.env` file (optional, for Google Maps):**
   ```bash
   echo "VITE_API_BASE=http://localhost:8000/api" > .env
   echo "VITE_GOOGLE_MAPS_API_KEY=your_key_here" >> .env
   ```

4. **Start frontend dev server:**
   ```bash
   npm run dev
   ```

   The frontend will be available at http://localhost:5173

## Step 4: ML Model Setup

The app needs a YOLOv8 model for inference. You have two options:

### Option 1: Download Pre-trained Model (Quick Start)
```bash
cd backend/models
# Download a YOLOv8 model (you'll need to find a road damage detection model)
# Or use a general YOLOv8 model for testing:
wget https://github.com/ultralytics/assets/releases/download/v0.0.0/yolov8n.pt -O yolov8n.pt
```

### Option 2: Use Without Model (Testing)
The app will return a 503 error if the model is missing, but you can test the API structure.

## Troubleshooting

### PostgreSQL Connection Issues
- Make sure PostgreSQL is running: `brew services list`
- Check connection: `psql -U postgres -d road_iq`
- Update `.env` with correct credentials

### Port Already in Use
- Backend: Change port in `uvicorn` command or kill process on port 8000
- Frontend: Vite will automatically use next available port

### Python Import Errors
- Make sure virtual environment is activated: `source venv/bin/activate`
- Reinstall dependencies: `pip install -r requirements.txt`

## Quick Start Commands

Once everything is set up, you can use these commands:

**Terminal 1 (Backend):**
```bash
cd /Users/vishalm/Desktop/RoadIQ/road-iq/backend
source venv/bin/activate
uvicorn app.main:app --reload
```

**Terminal 2 (Frontend):**
```bash
cd /Users/vishalm/Desktop/RoadIQ/road-iq/frontend
npm run dev
```
