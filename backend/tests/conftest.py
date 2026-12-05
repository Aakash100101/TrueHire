import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

import app.models.application  # noqa: F401
from app.db.database import Base, get_db
from app.main import app


@pytest.fixture(autouse=True)
def isolated_test_db(monkeypatch):
    """
    Provides a fresh, isolated in-memory SQLite database for every test.
    Prevents tests from creating or modifying local truhire.db files.
    """
    test_engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)
    Base.metadata.create_all(bind=test_engine)

    # Ensure health check probes also use the isolated in-memory engine
    monkeypatch.setattr("app.db.database.engine", test_engine)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    try:
        yield TestingSessionLocal
    finally:
        app.dependency_overrides.clear()
        Base.metadata.drop_all(bind=test_engine)
        test_engine.dispose()
