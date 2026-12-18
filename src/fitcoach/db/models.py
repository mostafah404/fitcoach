"""Database tables.

Each class with ``table=True`` is one table; each attribute is one column.

Every table follows the same two-class pattern:

- ``XxxBase``: the fields a user can send, with their validation rules. It is NOT a
  table. In step 4 the API's request models (e.g. ``DailyLogCreate``) build on it.
- ``Xxx(XxxBase, table=True)``: the real table. Adds what only the database decides:
  the ``id`` primary key and the ``created_at`` timestamp.

We write ``dt.date`` (not ``date``) because one column is itself called ``date``;
``dt.`` keeps the column name and the type from being confused.

Why split them? A user must never choose their own ``id`` or ``created_at``, and
SQLModel only runs validation on non-table models, so the rules live in the Base class.
"""

import datetime as dt
from enum import StrEnum

import sqlalchemy as sa
from sqlmodel import Field, Relationship, SQLModel

# Give every index and constraint a predictable name, e.g. "fk_workout_set_workout_id_workout".
# Without this, some databases invent random names, and a later migration can't find a
# constraint to change or drop it (SQLite's batch mode needs the names in particular).
SQLModel.metadata.naming_convention = {
    "ix": "ix_%(column_0_label)s",
    "uq": "uq_%(table_name)s_%(column_0_name)s",
    "ck": "ck_%(table_name)s_%(constraint_name)s",
    "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
    "pk": "pk_%(table_name)s",
}


def utc_now() -> dt.datetime:
    """Current time in UTC. Storing UTC avoids time-zone and daylight-saving bugs."""
    return dt.datetime.now(dt.UTC)


# ---------------------------------------------------------------------------
# Choices: a column that only accepts a fixed set of values.
# StrEnum members are also plain strings, so they turn into JSON nicely.
# ---------------------------------------------------------------------------


class MealType(StrEnum):
    BREAKFAST = "breakfast"
    LUNCH = "lunch"
    DINNER = "dinner"
    SNACK = "snack"


class MealSource(StrEnum):
    MANUAL = "manual"  # typed in by the user
    AI = "ai"  # estimated by the meal parser (week 7)


class WorkoutKind(StrEnum):
    STRENGTH = "strength"
    CARDIO = "cardio"


def as_text(enum_cls: type[StrEnum]) -> sa.Enum:
    """Store a choice as plain text, using its lowercase value ("breakfast").

    By default SQLAlchemy would store the member NAME ("BREAKFAST") and, on Postgres,
    create a special ENUM type that needs an awkward migration every time we add a new
    choice. Plain text works the same on SQLite and Postgres; Pydantic already checks
    that only allowed values get in.
    """
    return sa.Enum(
        enum_cls,
        native_enum=False,
        values_callable=lambda members: [m.value for m in members],
        length=20,
    )


# ---------------------------------------------------------------------------
# daily_log: one row per day
# ---------------------------------------------------------------------------


class DailyLogBase(SQLModel):
    # unique=True: the database itself refuses a second row for the same day.
    # index=True: makes "find the log for this date" fast.
    date: dt.date = Field(unique=True, index=True)
    weight_kg: float | None = Field(default=None, gt=20, lt=400)
    steps: int | None = Field(default=None, ge=0, le=150_000)
    sleep_hours: float | None = Field(default=None, ge=0, le=24)
    notes: str | None = Field(default=None, max_length=1000)


class DailyLog(DailyLogBase, table=True):
    __tablename__ = "daily_log"

    id: int | None = Field(default=None, primary_key=True)
    created_at: dt.datetime = Field(default_factory=utc_now)


# ---------------------------------------------------------------------------
# meal: one row per meal
# ---------------------------------------------------------------------------


class MealBase(SQLModel):
    date: dt.date = Field(index=True)
    eaten_at: dt.time | None = None
    meal_type: MealType = Field(sa_type=as_text(MealType))
    description: str = Field(min_length=1, max_length=500)
    calories: int = Field(ge=0, le=10_000)
    protein_g: float | None = Field(default=None, ge=0, le=1000)
    carbs_g: float | None = Field(default=None, ge=0, le=2000)
    fat_g: float | None = Field(default=None, ge=0, le=1000)
    source: MealSource = Field(default=MealSource.MANUAL, sa_type=as_text(MealSource))


class Meal(MealBase, table=True):
    __tablename__ = "meal"

    id: int | None = Field(default=None, primary_key=True)
    created_at: dt.datetime = Field(default_factory=utc_now)


# ---------------------------------------------------------------------------
# workout (one row per session) and workout_set (the sets inside it)
# ---------------------------------------------------------------------------


class WorkoutBase(SQLModel):
    date: dt.date = Field(index=True)
    kind: WorkoutKind = Field(sa_type=as_text(WorkoutKind))
    activity: str = Field(min_length=1, max_length=100)  # "running", "push day"
    duration_min: float = Field(gt=0, le=600)  # needed for cardio calories (MET)
    distance_km: float | None = Field(default=None, ge=0, le=500)
    notes: str | None = Field(default=None, max_length=1000)


class Workout(WorkoutBase, table=True):
    __tablename__ = "workout"

    id: int | None = Field(default=None, primary_key=True)
    created_at: dt.datetime = Field(default_factory=utc_now)

    # Not a column: a Python-side shortcut. workout.sets gives this session's sets,
    # in the order they were logged. cascade_delete=True: deleting a workout also
    # deletes its sets.
    sets: list["WorkoutSet"] = Relationship(
        back_populates="workout",
        cascade_delete=True,
        sa_relationship_kwargs={"order_by": "WorkoutSet.id"},
    )


class WorkoutSetBase(SQLModel):
    exercise: str = Field(min_length=1, max_length=100)  # "bench press"
    set_no: int = Field(ge=1, le=100)
    reps: int = Field(ge=0, le=1000)
    weight_kg: float | None = Field(default=None, ge=0, le=1000)  # None = bodyweight


class WorkoutSet(WorkoutSetBase, table=True):
    __tablename__ = "workout_set"

    id: int | None = Field(default=None, primary_key=True)
    # Foreign key: points at a row in the workout table. ondelete="CASCADE" makes the
    # database itself remove the sets when their workout is deleted.
    workout_id: int = Field(foreign_key="workout.id", index=True, ondelete="CASCADE")
    created_at: dt.datetime = Field(default_factory=utc_now)

    workout: Workout | None = Relationship(back_populates="sets")
