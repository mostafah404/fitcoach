"""Shared test fixtures. pytest loads this file automatically.

A fixture is a function that prepares something a test needs. A test asks for it
simply by naming it as a parameter: ``def test_x(session): ...``.
"""

from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.pool import StaticPool
from sqlmodel import Session, SQLModel

from fitcoach.api.main import app
from fitcoach.db import models  # noqa: F401  (importing registers the tables)
from fitcoach.db.session import get_session, make_engine


@pytest.fixture
def session() -> Iterator[Session]:
    """A brand-new, empty in-memory database for each test.

    "sqlite://" (no file name) lives only in memory and vanishes after the test, so
    tests never touch your real data and never affect each other.

    StaticPool keeps ONE connection for the whole test. Without it, every new
    connection to "sqlite://" would open a different, empty database; the API runs
    endpoints in another thread, which would get its own connection and see no tables.
    """
    engine = make_engine("sqlite://", poolclass=StaticPool)
    SQLModel.metadata.create_all(engine)  # tests only; the real DB uses migrations
    with Session(engine) as session:
        yield session
    engine.dispose()


@pytest.fixture
def client(session: Session) -> Iterator[TestClient]:
    """An HTTP client for the API that uses the test database instead of the real one.

    dependency_overrides swaps a dependency for the duration of the test: wherever an
    endpoint asks for get_session, FastAPI hands it our in-memory session instead.
    """
    app.dependency_overrides[get_session] = lambda: session
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
