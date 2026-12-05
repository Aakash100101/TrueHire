import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "TruHire"
    assert data["tagline"] == "Trust Beyond the Application."
    assert data["status"] == "operational"
    assert "health_check" in data
    assert "api_v1" in data


def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["service"] == "TruHire"
    assert "version" in data
    assert "timestamp" in data


def test_api_v1_status():
    response = client.get("/api/v1/status")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "online"
    assert data["service"] == "TruHire"
    assert "modules" in data


def test_docs_available_in_development():
    """Swagger UI and OpenAPI schema should be accessible in development."""
    response = client.get("/docs")
    assert response.status_code == 200
    openapi_res = client.get("/openapi.json")
    assert openapi_res.status_code == 200


def test_docs_disabled_in_production(monkeypatch):
    """In production, /docs, /redoc, and /openapi.json must be disabled (404)."""
    monkeypatch.setattr("app.core.config.settings.ENVIRONMENT", "production")
    monkeypatch.setattr("app.core.config.settings.ENABLE_API_DOCS", None)

    from app.main import create_app
    prod_app = create_app()
    prod_client = TestClient(prod_app)

    assert prod_client.get("/docs").status_code == 404
    assert prod_client.get("/redoc").status_code == 404
    assert prod_client.get("/openapi.json").status_code == 404

    root_data = prod_client.get("/").json()
    assert "docs_url" not in root_data

    # Essential operational endpoints must remain functional
    assert prod_client.get("/health").status_code == 200
    assert prod_client.get("/api/v1/status").status_code == 200


def test_docs_explicit_override_in_production(monkeypatch):
    """ENABLE_API_DOCS=True should explicitly allow docs in production/staging if required."""
    monkeypatch.setattr("app.core.config.settings.ENVIRONMENT", "production")
    monkeypatch.setattr("app.core.config.settings.ENABLE_API_DOCS", True)

    from app.main import create_app
    override_app = create_app()
    override_client = TestClient(override_app)

    assert override_client.get("/docs").status_code == 200
    assert override_client.get("/openapi.json").status_code == 200


def test_docs_explicit_disable_in_development(monkeypatch):
    """ENABLE_API_DOCS=False should disable docs even in development mode."""
    monkeypatch.setattr("app.core.config.settings.ENVIRONMENT", "development")
    monkeypatch.setattr("app.core.config.settings.ENABLE_API_DOCS", False)

    from app.main import create_app
    disabled_app = create_app()
    disabled_client = TestClient(disabled_app)

    assert disabled_client.get("/docs").status_code == 404
    assert disabled_client.get("/openapi.json").status_code == 404
