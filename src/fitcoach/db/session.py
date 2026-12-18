"""Connection to the database.

- ``engine``: the app's single connection manager, created once from DATABASE_URL.
- ``get_session``: hands each API request its own short-lived session (one
  "conversation" with the database) and always closes it afterwards.
"""

from collections.abc import Iterator
from typing import Any

from sqlalchemy import Engine, event
from sqlmodel import Session, create_engine

from fitcoach.config import settings


def make_engine(url: str, **engine_options: Any) -> Engine:
    """Create an engine. SQLite needs two extra settings; other databases don't.

    ``engine_options`` are passed straight to SQLAlchemy (tests use this to keep a
    single in-memory database alive across threads).
    """
    is_sqlite = url.startswith("sqlite")
    # SQLite connections normally refuse to be used from another thread; FastAPI may
    # run a request in a different thread than the one that opened the connection.
    connect_args = {"check_same_thread": False} if is_sqlite else {}
    engine = create_engine(url, connect_args=connect_args, **engine_options)

    if is_sqlite:
        # SQLite ignores foreign keys unless asked, on every new connection.
        # Without this, deleting a workout would leave its sets orphaned.
        @event.listens_for(engine, "connect")
        def _enable_foreign_keys(dbapi_connection, _record) -> None:
            dbapi_connection.execute("PRAGMA foreign_keys=ON")

    return engine


engine = make_engine(settings.database_url)


def get_session() -> Iterator[Session]:
    """FastAPI dependency: one session per request, closed even if the request fails."""
    with Session(engine) as session:
        yield session
