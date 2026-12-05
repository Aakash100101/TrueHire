import time
from datetime import datetime, timezone
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.api.v1.router import api_router
from app.db.database import check_db_connection, init_db

start_time = 0.0


@asynccontextmanager
async def lifespan(app: FastAPI):
    global start_time
    start_time = time.time()
    init_db()
    yield


def create_app() -> FastAPI:
    """Create and configure FastAPI application with environment-aware documentation security."""
    application = FastAPI(
        title=f"{settings.PROJECT_NAME} API",
        description=settings.DESCRIPTION,
        version=settings.VERSION,
        docs_url=settings.docs_url,
        redoc_url=settings.redoc_url,
        openapi_url=settings.openapi_url,
        lifespan=lifespan,
    )

    # CORS Middleware
    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.BACKEND_CORS_ORIGINS,
        allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:[0-9]+)?$",
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
        expose_headers=["*"],
    )

    @application.get("/", tags=["Root"])
    def root():
        """Root endpoint with TruHire product identity and metadata."""
        payload = {
            "name": settings.PROJECT_NAME,
            "tagline": settings.TAGLINE,
            "description": settings.DESCRIPTION,
            "version": settings.VERSION,
            "status": "operational",
            "health_check": "/health",
            "api_v1": settings.API_V1_STR,
        }
        if settings.docs_url:
            payload["docs_url"] = settings.docs_url
        return payload

    @application.get("/health", tags=["System"])
    def health_check():
        """Health check endpoint to verify backend service readiness."""
        uptime = time.time() - start_time if start_time > 0 else 0.0
        db_ok = check_db_connection()
        return {
            "status": "healthy" if db_ok else "degraded",
            "service": settings.PROJECT_NAME,
            "version": settings.VERSION,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "uptime_seconds": round(uptime, 2),
            "environment": settings.ENVIRONMENT,
            "database": "connected" if db_ok else "unreachable",
        }

    # Include API v1 routes
    application.include_router(api_router, prefix=settings.API_V1_STR)

    return application


app = create_app()


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
