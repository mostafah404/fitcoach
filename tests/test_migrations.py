"""Tests for the Alembic migrations.

They run the real migration scripts on a temporary database file, the same way
``uv run alembic upgrade head`` does on your laptop and on the server.
"""

from pathlib import Path

import pytest
from alembic import command
from alembic.autogenerate import compare_metadata
from alembic.config import Config
from alembic.migration import MigrationContext
from sqlalchemy import create_engine, inspect
from sqlmodel import SQLModel

from fitcoach.db import models  # noqa: F401  (registers the tables)

ROOT = Path(__file__).resolve().parents[1]
TABLES = {"daily_log", "meal", "workout", "workout_set"}


@pytest.fixture
def db_url(tmp_path: Path) -> str:
    """A fresh, empty database file in a temporary folder pytest deletes afterwards."""
    return f"sqlite:///{tmp_path / 'test.db'}"


def alembic_config(db_url: str) -> Config:
    config = Config(str(ROOT / "alembic.ini"))
    config.set_main_option("sqlalchemy.url", db_url)  # env.py uses this instead of .env
    return config


def test_upgrade_creates_all_tables(db_url: str) -> None:
    command.upgrade(alembic_config(db_url), "head")

    table_names = set(inspect(create_engine(db_url)).get_table_names())
    assert table_names >= TABLES
    assert "alembic_version" in table_names  # where Alembic records its position


def test_migrations_match_the_models(db_url: str) -> None:
    """Guard rail: if someone changes models.py but forgets to write a migration,
    the database and the models disagree, and this test fails."""
    command.upgrade(alembic_config(db_url), "head")

    with create_engine(db_url).connect() as connection:
        differences = compare_metadata(MigrationContext.configure(connection), SQLModel.metadata)

    assert differences == []


def test_downgrade_removes_everything(db_url: str) -> None:
    config = alembic_config(db_url)
    command.upgrade(config, "head")
    command.downgrade(config, "base")  # "base" = before the first migration

    table_names = set(inspect(create_engine(db_url)).get_table_names())
    assert table_names.isdisjoint(TABLES)
