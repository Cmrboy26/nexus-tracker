import os
import sys

import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "src"))

# The database module reads these at import time, so they must be configured
# before `database` is first imported anywhere in the test session.
os.environ.setdefault("AUTH0_DOMAIN", "example.auth0.com")
os.environ.setdefault("AUTH0_AUDIENCE", "https://example.test/")
os.environ.setdefault("DATABASE_PATH", os.path.join(os.path.dirname(__file__), "test.db"))


@pytest.fixture
def app(monkeypatch):
    monkeypatch.setenv("AUTH0_DOMAIN", "example.auth0.com")
    monkeypatch.setenv("AUTH0_AUDIENCE", "https://example.test/")

    from api import create_api

    return create_api()


@pytest.fixture
def client(app):
    """A client authenticated as the test user, across every router."""
    from auth import get_user
    from models.user_model import User

    user = User(id="00000000-0000-0000-0000-000000000001", auth0_id="test-user")
    app.dependency_overrides[get_user] = lambda: user

    # Each router installs its own `Depends(auth0.require_auth())` dependency, so
    # override every one of them to keep authenticated routes reachable.
    # NOTE: `routers.*` modules rebind a module-level `router` name, so use a
    # distinct loop variable to avoid clobbering it.
    from routers import note as note_router, tracking as tracking_router, user as user_router

    for api_router in (note_router.router, tracking_router.router, user_router.router):
        for dependency in api_router.dependencies:
            app.dependency_overrides[dependency.dependency] = lambda: {"sub": "test-user"}

    with TestClient(app) as test_client:
        yield test_client