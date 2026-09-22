# ✅ Setup Complete! Here's How to Run

## Migration Status
✓ Database migrations completed successfully
✓ Impact field added to analysis_results table

## Start the Application

### Terminal 1: Backend Server

```bash
cd /Users/ishaansharma/projects/RoadIQ/road-iq/backend
source venv/bin/activate
uvicorn app.main:app --reload
```

Backend will be available at: **http://localhost:8000**
API docs at: **http://localhost:8000/docs**

### Terminal 2: Frontend Server (NEW TERMINAL WINDOW)

```bash
cd /Users/ishaansharma/projects/RoadIQ/road-iq/frontend
npm install  # First time only
npm run dev
```

Frontend will be available at: **http://localhost:5173**

## Quick Test

1. Open http://localhost:5173 in your browser
2. Upload an image on the Upload page
3. View the analysis - you should see the new "Impact & Downsides" section!

## What's Configured

- ✅ PostgreSQL running on localhost:5432
- ✅ Database: road_iq (created)
- ✅ Virtual environment: backend/venv
- ✅ Dependencies: installed
- ✅ Migrations: all run (including impact field)
- ✅ Mock inference: enabled (for testing without model)

## Troubleshooting

- **Backend won't start**: Make sure PostgreSQL is running: `brew services list`
- **Database connection error**: Check `.env` file has correct DATABASE_URL
- **Frontend won't start**: Run `npm install` in frontend directory
