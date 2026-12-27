"""Endpoints for workouts. A workout is saved together with its sets in one request."""

import datetime as dt
from collections.abc import Sequence

from fastapi import APIRouter, status
from sqlalchemy.orm import selectinload
from sqlmodel import select

from fitcoach.api.deps import SessionDep, get_or_404
from fitcoach.api.schemas import WorkoutCreate, WorkoutRead, WorkoutUpdate
from fitcoach.db.models import Workout, WorkoutSet

router = APIRouter(prefix="/workouts", tags=["workouts"])


@router.post("", response_model=WorkoutRead, status_code=status.HTTP_201_CREATED)
def create_workout(data: WorkoutCreate, session: SessionDep) -> Workout:
    """Save a session and its sets. Cardio sessions usually send no sets."""
    workout = Workout.model_validate(data.model_dump(exclude={"sets"}))
    # WorkoutSet(...) instead of model_validate: workout_id doesn't exist yet. The
    # database creates the workout's id when saving, and SQLAlchemy fills it into
    # each set automatically through the relationship.
    workout.sets = [WorkoutSet(**s.model_dump()) for s in data.sets]
    session.add(workout)  # adding the workout also adds its sets (one transaction)
    session.commit()
    session.refresh(workout)
    return workout


@router.get("", response_model=list[WorkoutRead])
def list_workouts(
    session: SessionDep,
    start: dt.date | None = None,
    end: dt.date | None = None,
) -> Sequence[Workout]:
    """List workouts with their sets, oldest first."""
    # selectinload: fetch all the sets in ONE extra query, instead of one query per
    # workout (the "N+1 queries" problem: 100 workouts would mean 101 queries).
    query = select(Workout).options(selectinload(Workout.sets)).order_by(Workout.date, Workout.id)
    if start is not None:
        query = query.where(Workout.date >= start)
    if end is not None:
        query = query.where(Workout.date <= end)
    return session.exec(query).all()


@router.get("/{workout_id}", response_model=WorkoutRead)
def get_workout(workout_id: int, session: SessionDep) -> Workout:
    return get_or_404(session, Workout, workout_id)


@router.patch("/{workout_id}", response_model=WorkoutRead)
def update_workout(workout_id: int, data: WorkoutUpdate, session: SessionDep) -> Workout:
    """Change only the fields sent. Sending ``sets`` replaces all the sets."""
    workout = get_or_404(session, Workout, workout_id)
    workout.sqlmodel_update(data.model_dump(exclude_unset=True, exclude={"sets"}))
    if data.sets is not None:
        # The old sets are deleted by the relationship's cascade ("delete-orphan").
        workout.sets = [WorkoutSet(**s.model_dump()) for s in data.sets]
    session.add(workout)
    session.commit()
    session.refresh(workout)
    return workout


@router.delete("/{workout_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_workout(workout_id: int, session: SessionDep) -> None:
    """Delete a session; its sets are deleted with it."""
    session.delete(get_or_404(session, Workout, workout_id))
    session.commit()
