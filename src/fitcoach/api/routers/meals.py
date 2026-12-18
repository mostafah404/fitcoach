"""Endpoints for meals. Same pattern as daily logs, but a day can have many meals."""

import datetime as dt
from collections.abc import Sequence

from fastapi import APIRouter, status
from sqlmodel import select

from fitcoach.api.deps import SessionDep, get_or_404
from fitcoach.api.schemas import MealCreate, MealRead, MealUpdate
from fitcoach.db.models import Meal

router = APIRouter(prefix="/meals", tags=["meals"])


@router.post("", response_model=MealRead, status_code=status.HTTP_201_CREATED)
def create_meal(data: MealCreate, session: SessionDep) -> Meal:
    meal = Meal.model_validate(data)
    session.add(meal)
    session.commit()
    session.refresh(meal)
    return meal


@router.get("", response_model=list[MealRead])
def list_meals(
    session: SessionDep,
    start: dt.date | None = None,
    end: dt.date | None = None,
) -> Sequence[Meal]:
    """List meals by date, then time eaten. ``start`` and ``end`` are inclusive."""
    query = select(Meal).order_by(Meal.date, Meal.eaten_at, Meal.id)
    if start is not None:
        query = query.where(Meal.date >= start)
    if end is not None:
        query = query.where(Meal.date <= end)
    return session.exec(query).all()


@router.get("/{meal_id}", response_model=MealRead)
def get_meal(meal_id: int, session: SessionDep) -> Meal:
    return get_or_404(session, Meal, meal_id)


@router.patch("/{meal_id}", response_model=MealRead)
def update_meal(meal_id: int, data: MealUpdate, session: SessionDep) -> Meal:
    meal = get_or_404(session, Meal, meal_id)
    meal.sqlmodel_update(data.model_dump(exclude_unset=True))
    session.add(meal)
    session.commit()
    session.refresh(meal)
    return meal


@router.delete("/{meal_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_meal(meal_id: int, session: SessionDep) -> None:
    session.delete(get_or_404(session, Meal, meal_id))
    session.commit()
