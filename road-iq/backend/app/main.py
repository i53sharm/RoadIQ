from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import engine, Base
from app.api.routes import health, images, map, feedback, streetview

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="RoadIQ API",
    description="Road condition analysis API using ML inference",
    version="0.1.0",
)

# CORS middleware - allow all origins for development and production
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "https://roadiq.ca",
        "https://www.roadiq.ca",
        "https://app.roadiq.ca",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(health.router, prefix="/api", tags=["health"])
app.include_router(images.router, prefix="/api", tags=["images"])
app.include_router(map.router, prefix="/api", tags=["map"])
app.include_router(feedback.router, prefix="/api", tags=["feedback"])
app.include_router(streetview.router, prefix="/api", tags=["streetview"])


@app.on_event("startup")
async def startup_event():
    """Initialize services on startup."""
    from app.services.inference import InferenceService
    # Initialize inference service (loads model)
    InferenceService.get_instance()


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
