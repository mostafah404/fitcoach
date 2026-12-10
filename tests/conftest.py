"""Shared test fixtures. pytest loads this file automatically.

A fixture is a function that prepares something a test needs. A test asks for it
simply by naming it as a parameter: ``def test_x(session): ...``.
"""

from collections.abc import Iterator

import pytest
from sqlmodel import Session, SQLModel

from fitcoach.db import models  # noqa: F401  (importing registers the tables)
from fitcoach.db.session import make_engine


@pytest.fixture
def session() -> Iterator[Session]:
    """A brand-new, empty in-memory database for each test.

    "sqlite://" (no file name) lives only in memory and vanishes after the test, so
    tests never touch your real data and never affect each other.
    """
    engine = make_engine("sqlite://")
    SQLModel.metadata.create_all(engine)  # tests only; the real DB uses migrations
    with Session(engine) as session:
        yield session
    engine.dispose()
