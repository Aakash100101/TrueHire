from fastapi import APIRouter
from datetime import datetime, timezone
from app.core.config import settings
from app.api.v1.applications import router as applications_router

api_router = APIRouter()

# Mount modular sub-routers
api_router.include_router(applications_router)


@api_router.get("/status", tags=["System"])
def get_api_status():
    """Returns v1 API status and capabilities."""
    return {
        "status": "online",
        "api_version": "v1",
        "service": settings.PROJECT_NAME,
        "tagline": settings.TAGLINE,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "modules": {
            "document_processing": "active",
            "ai_content_analysis": "active",
            "bot_detection_signals": "active",
            "database_persistence": "active",
            "integrity_scoring": "in_development",
        },
    }
