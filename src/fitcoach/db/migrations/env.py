"""Alembic's entry point: runs every time you call ``uv run alembic ...``.

It answers three questions for Alembic:
1. Which database?  -> DATABASE_URL from our settings (or a URL a test passes in).
2. What should the tables look like?  -> our SQLModel models (target_metadata).
3. How to run the migration?  -> "online" (connected) or "offline" (print SQL only).
"""

from logging.config import fileConfig

from alembic import context
from sqlalchemy import engine_from_config, pool
from sqlmodel import SQLModel

from fitcoach.config import settings
from fitcoach.db import models  # noqa: F401  (importing registers every table)

config = context.config

# Set up logging from alembic.ini (only when run from the command line).
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# 1. Which database: a test may set "sqlalchemy.url"; otherwise use our settings.
if not config.get_main_option("sqlalchemy.url"):
    config.set_main_option("sqlalchemy.url", settings.database_url)

# 2. What the tables should look like. Autogenerate compares this with the database.
target_metadata = SQLModel.metadata


def is_sqlite() -> bool:
    return config.get_main_option("sqlalchemy.url", "").startswith("sqlite")


def run_migrations_offline() -> None:
    """Offline mode: print the SQL instead of running it (``alembic upgrade head --sql``).
    Useful to see exactly what a migration will do to a production database."""
    context.configure(
        url=config.get_main_option("sqlalchemy.url"),
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        render_as_batch=is_sqlite(),
    )
    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    """Online mode: connect to the database and apply the migrations.

    We deliberately use a plain engine here, not the app's ``make_engine``: the app turns
    SQLite foreign keys ON, and during a "batch" table rebuild that would make SQLite
    cascade-delete child rows (e.g. workout sets) when it drops the old parent table.
    """
    connectable = engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )
    with connectable.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            # SQLite can't ALTER most things in place. Batch mode rebuilds the table
            # (create new -> copy rows -> drop old -> rename) so the same migrations
            # work on SQLite (laptop) and Postgres (online).
            render_as_batch=is_sqlite(),
        )
        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
