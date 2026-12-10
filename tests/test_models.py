"""Tests for the database tables: they save, load, validate and enforce their rules."""

import datetime as dt

import pytest
from pydantic import ValidationError
from sqlalchemy.exc import IntegrityError
from sqlmodel import Session, select

from fitcoach.db.models import (
    DailyLog,
    DailyLogBase,
    Meal,
    MealSource,
    MealType,
    Workout,
    WorkoutKind,
    WorkoutSet,
)

DAY = dt.date(2026, 12, 7)


def test_daily_log_is_saved_and_loaded(session: Session) -> None:
    session.add(DailyLog(date=DAY, weight_kg=82.4, steps=9500, sleep_hours=7.5))
    session.commit()

    log = session.exec(select(DailyLog).where(DailyLog.date == DAY)).one()

    assert log.id is not None  # the database assigned it
    assert log.weight_kg == 82.4
    assert log.created_at is not None


def test_only_one_daily_log_per_date(session: Session) -> None:
    session.add(DailyLog(date=DAY, weight_kg=82.4))
    session.commit()

    session.add(DailyLog(date=DAY, weight_kg=81.9))
    with pytest.raises(IntegrityError):  # the UNIQUE rule on date
        session.commit()


def test_impossible_weight_is_rejected() -> None:
    # Validation happens in the Base model (the shape the API will receive).
    with pytest.raises(ValidationError):
        DailyLogBase(date=DAY, weight_kg=-5)


def test_meal_defaults_to_manual_source(session: Session) -> None:
    meal = Meal(
        date=DAY,
        meal_type=MealType.BREAKFAST,
        description="2 eggs and a slice of toast",
        calories=260,
        protein_g=15,
    )
    session.add(meal)
    session.commit()
    session.refresh(meal)

    assert meal.source == MealSource.MANUAL
    assert meal.meal_type == "breakfast"  # StrEnum compares equal to its text


def test_workout_holds_its_sets(session: Session) -> None:
    workout = Workout(date=DAY, kind=WorkoutKind.STRENGTH, activity="push day", duration_min=60)
    workout.sets = [
        WorkoutSet(exercise="bench press", set_no=1, reps=8, weight_kg=60),
        WorkoutSet(exercise="bench press", set_no=2, reps=8, weight_kg=60),
    ]
    session.add(workout)
    session.commit()
    session.refresh(workout)

    assert len(workout.sets) == 2
    assert workout.sets[0].workout_id == workout.id


def test_deleting_a_workout_deletes_its_sets(session: Session) -> None:
    workout = Workout(date=DAY, kind=WorkoutKind.STRENGTH, activity="legs", duration_min=45)
    workout.sets = [WorkoutSet(exercise="squat", set_no=1, reps=5, weight_kg=100)]
    session.add(workout)
    session.commit()

    session.delete(workout)
    session.commit()

    assert session.exec(select(WorkoutSet)).all() == []


def test_set_cannot_point_to_missing_workout(session: Session) -> None:
    # Foreign keys are enforced: a set needs a real workout.
    session.add(WorkoutSet(workout_id=999, exercise="curl", set_no=1, reps=10))
    with pytest.raises(IntegrityError):
        session.commit()
