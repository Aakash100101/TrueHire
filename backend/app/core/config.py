from typing import List, Optional
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    PROJECT_NAME: str = "TruHire"
    TAGLINE: str = "Trust Beyond the Application."
    DESCRIPTION: str = (
        "An AI-powered recruitment integrity platform that analyzes potential "
        "AI-generated resume and cover-letter content and detects suspicious automated job applications."
    )
    VERSION: str = "0.1.0"
    API_V1_STR: str = "/api/v1"
    
    # CORS
    BACKEND_CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
    ]
    
    # Environment & Documentation Security
    # In production, interactive Swagger/OpenAPI docs are disabled by default
    ENVIRONMENT: str = "development"
    DEBUG: bool = True
    ENABLE_API_DOCS: Optional[bool] = None  # None = auto-detect by environment (dev=enabled, prod=disabled)

    @property
    def is_production(self) -> bool:
        return self.ENVIRONMENT.lower() in ("production", "prod")

    @property
    def docs_url(self) -> Optional[str]:
        if self.ENABLE_API_DOCS is False:
            return None
        if self.ENABLE_API_DOCS is True:
            return "/docs"
        return None if self.is_production else "/docs"

    @property
    def redoc_url(self) -> Optional[str]:
        if self.ENABLE_API_DOCS is False:
            return None
        if self.ENABLE_API_DOCS is True:
            return "/redoc"
        return None if self.is_production else "/redoc"

    @property
    def openapi_url(self) -> Optional[str]:
        if self.ENABLE_API_DOCS is False:
            return None
        if self.ENABLE_API_DOCS is True:
            return "/openapi.json"
        return None if self.is_production else "/openapi.json"
    
    # Upload limits & supported formats (Phase 2A)
    MAX_UPLOAD_SIZE_BYTES: int = 5 * 1024 * 1024  # 5 MB default limit
    ALLOWED_EXTENSIONS: List[str] = [".pdf", ".docx"]
    
    # Database decision: SQLite for development/local execution, Postgres ready for production
    DATABASE_URL: str = "sqlite:///./truhire.db"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )


settings = Settings()
