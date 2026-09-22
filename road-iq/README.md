# RoadIQ - Road Condition Analyzer

A full-stack application for analyzing road conditions using ML inference. Upload road images to detect potholes, cracks, patches, and lane fading, and get a Road Health Score with actionable recommendations.

## Tech Stack

- **Backend**: FastAPI (Python 3.11), SQLAlchemy 2.0, Alembic, PostgreSQL, Pydantic v2
- **ML**: YOLOv8 via Ultralytics (inference only)
- **Frontend**: React + TypeScript + Vite + TanStack Query + React Router
- **Maps**: Google Maps API (optional)

## 📖 Documentation

All documentation is organized in the [`docs/`](docs/) directory:

- **[Getting Started](docs/setup/START_HERE.md)** - New to the project? Start here!
- **[Quick Start Guide](docs/setup/QUICK_START.md)** - Fast setup instructions
- **[Local Development Setup](docs/setup/SETUP_LOCAL.md)** - Detailed setup guide
- **[Training Guide](docs/training/TRAINING_QUICK_START.md)** - ML model training
- **[Full Documentation Index](docs/README.md)** - Complete documentation index

## Quick Start

### Prerequisites

- Docker and Docker Compose
- Node.js 18+ (for local frontend dev)
- Python 3.11+ (for local backend dev)

### Setup

1. **Clone and navigate to the project:**
   ```bash
   cd road-iq
   ```

2. **Configure environment:**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and add your Google Maps API key if using the map page.

3. **Start database and backend:**
   ```bash
   docker compose up --build
   ```

4. **Run database migrations:**
   In a new terminal (or inside the backend container):
   ```bash
   docker compose exec backend alembic upgrade head
   ```

5. **Start frontend (development):**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

6. **Access the application:**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:8000
   - API Docs: http://localhost:8000/docs

## Project Structure

```
road-iq/
├── backend/              # FastAPI backend
│   ├── app/
│   │   ├── core/        # Config, database, logging
│   │   ├── models/      # SQLAlchemy models
│   │   ├── schemas/     # Pydantic schemas
│   │   ├── services/    # Business logic (inference, scoring, etc.)
│   │   └── api/         # API routes
│   ├── migrations/      # Alembic migrations
│   └── tests/           # Pytest tests
├── frontend/            # React frontend
│   └── src/
│       ├── api/         # API client
│       ├── pages/       # Page components
│       └── components/  # Reusable components
└── docker-compose.yml   # Docker orchestration
```

## API Endpoints

- `GET /api/health` - Health check
- `POST /api/analyze-image` - Upload and analyze an image
- `GET /api/images` - List all analyzed images
- `GET /api/images/{image_id}` - Get analysis details
- `GET /api/images/{image_id}/file` - Get image file
- `GET /api/map/points` - Get map points with scores

## ML Model Setup

The application uses YOLOv8 for inference. If model weights are not present at the configured `MODEL_PATH`, the API will return a graceful error with instructions.

For production, you can:
1. Download a pre-trained YOLOv8 model
2. Fine-tune on a road damage dataset
3. Place the model weights at the configured path

## Development

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate  # or `venv\Scripts\activate` on Windows
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Testing

### Backend
```bash
cd backend
pytest
```

### Frontend
```bash
cd frontend
npm test
```

## License

MIT
