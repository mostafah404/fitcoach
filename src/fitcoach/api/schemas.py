"""The shapes of data that travel over HTTP (requests and responses).

For each table there are up to three shapes:

- ``XxxCreate``: what the client sends to create a row. Only the user's fields,
  never ``id`` or ``created_at`` (the server decides those).
- ``XxxRead``: what the API sends back. Everything, including ``id`` and ``created_at``.
- ``XxxUpdate``: what the client sends to change a row (PATCH). Every field is
  optional, because the client sends only what changed.

The validation rules live in the ``Base`` classes in ``fitcoach.db.models``, so the
Create shapes reuse them. Update shapes repeat the limits because every field there
must become optional.
"""

import datetime as dt
from typing import ClassVar, Self

from pydantic import model_validator
from sqlmodel import Field, SQLModel

from fitcoach.db.models import (
    DailyLogBase,
    MealBase,
    MealSource,
    MealType,
    WorkoutBase,
    WorkoutKind,
    WorkoutSetBase,
)


class PatchModel(SQLModel):
    """Base for Update shapes.

    In a PATCH, ``{"notes": null}`` means "clear the notes", which is fine for optional
    columns. But ``{"date": null}`` would try to empty a required column, so it is
    refused with a 422 instead of crashing in the database.
    """

    not_nullable: ClassVar[frozenset[str]] = frozenset()

    @model_validator(mode="after")
    def _required_fields_cannot_be_null(self) -> Self:
        for name in self.not_nullable & self.model_fields_set:
            if getattr(self, name) is None:
                raise ValueError(f"'{name}' can't be empty")
        return self


# --- daily log -------------------------------------------------------------


class DailyLogCreate(DailyLogBase):
    pass


class DailyLogRead(DailyLogBase):
    id: int
    created_at: dt.datetime


class DailyLogUpdate(PatchModel):
    not_nullable = frozenset({"date"})

    date: dt.date | None = None
    weight_kg: float | None = Field(default=None, gt=20, lt=400)
    steps: int | None = Field(default=None, ge=0, le=150_000)
    sleep_hours: float | None = Field(default=None, ge=0, le=24)
    notes: str | None = Field(default=None, max_length=1000)


# --- meal ------------------------------------------------------------------


class MealCreate(MealBase):
    pass


class MealRead(MealBase):
    id: int
    created_at: dt.datetime


class MealUpdate(PatchModel):
    not_nullable = frozenset({"date", "meal_type", "description", "calories", "source"})

    date: dt.date | None = None
    eaten_at: dt.time | None = None
    meal_type: MealType | None = None
    description: str | None = Field(default=None, min_length=1, max_length=500)
    calories: int | None = Field(default=None, ge=0, le=10_000)
    protein_g: float | None = Field(default=None, ge=0, le=1000)
    carbs_g: float | None = Field(default=None, ge=0, le=2000)
    fat_g: float | None = Field(default=None, ge=0, le=1000)
    source: MealSource | None = None


# --- workout and its sets ----------------------------------------------------


class WorkoutSetCreate(WorkoutSetBase):
    pass


class WorkoutSetRead(WorkoutSetBase):
    id: int


class WorkoutCreate(WorkoutBase):
    # A whole session in one request: the workout and its sets together.
    sets: list[WorkoutSetCreate] = Field(default_factory=list, max_length=200)


class WorkoutRead(WorkoutBase):
    id: int
    created_at: dt.datetime
    sets: list[WorkoutSetRead]


class WorkoutUpdate(PatchModel):
    """Changes a session. ``sets``, if sent, REPLACES the whole list of sets.

    Replacing is simpler and safer than sending "change set 2, delete set 4": the client
    sends the list as it should look, and leaving ``sets`` out keeps them as they are.
    """

    not_nullable = frozenset({"date", "kind", "activity", "duration_min", "sets"})

    date: dt.date | None = None
    kind: WorkoutKind | None = None
    activity: str | None = Field(default=None, min_length=1, max_length=100)
    duration_min: float | None = Field(default=None, gt=0, le=600)
    distance_km: float | None = Field(default=None, ge=0, le=500)
    notes: str | None = Field(default=None, max_length=1000)
    sets: list[WorkoutSetCreate] | None = Field(default=None, max_length=200)
