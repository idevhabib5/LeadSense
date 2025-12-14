"""
FastAPI application entry point.
Configures CORS, includes routes, and sets up the API.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base
from app.routes import leads

# Create FastAPI app
app = FastAPI(
    title="LeadSense API",
    description="A simple lead management system for small businesses",
    version="1.0.0"
)


@app.on_event("startup")
async def startup_event():
    """Create database tables on startup."""
    try:
        Base.metadata.create_all(bind=engine)
    except Exception as e:
        # Log error but don't prevent app from starting
        print(f"Warning: Could not create database tables: {e}")
        print("Make sure PostgreSQL is running and DATABASE_URL is correct in .env file")

# Configure CORS for frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],  # Vite default port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(leads.router)


@app.get("/")
def root():
    """Root endpoint - API information."""
    return {
        "message": "LeadSense API",
        "version": "1.0.0",
        "docs": "/docs"
    }


@app.get("/health")
def health_check():
    """Health check endpoint."""
    return {"status": "healthy"}


