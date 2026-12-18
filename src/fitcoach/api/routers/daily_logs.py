"""Endpoints for daily logs: one row per day with weight, steps, sleep and notes."""

import datetime as dt
from collections.abc import Sequence

from fastapi import APIRouter, HTTPException, status
from sqlmodel import Session, select

from fitcoach.api.deps import SessionDep, get_or_404
from fitcoach.api.schemas import DailyLogCreate, DailyLogRead, DailyLogUpdate
from fitcoach.db.models import DailyLog

# Every path below starts with /daily-logs, and /docs groups them under "daily logs".
router = APIRouter(prefix="/daily-logs", tags=["daily logs"])


def ensure_date_is_free(session: Session, day: dt.date) -> None:
    """Only one log per day: refuse a second one with "409 Conflict"."""
    if session.exec(select(DailyLog).where(DailyLog.date == day)).first():
        raise HTTPException(
            status.HTTP_409_CONFLICT,
            f"There is already a log for {day}. Edit that one instead.",
        )


@router.post("", response_model=DailyLogRead, status_code=status.HTTP_201_CREATED)
def create_daily_log(data: DailyLogCreate, session: SessionDep) -> DailyLog:
    """Log a day: weight, steps, sleep and notes. One log per date."""
    ensure_date_is_free(session, data.date)
    log = DailyLog.model_validate(data)
    session.add(log)
    session.commit()
    session.refresh(log)  # reload what the database filled in (id, created_at)
    return log


@router.get("", response_model=list[DailyLogRead])
def list_daily_logs(
    session: SessionDep,
    start: dt.date | None = None,
    end: dt.date | None = None,
) -> Sequence[DailyLog]:
    """List logs, oldest first. Optional ``start`` and ``end`` dates are inclusive."""
    query = select(DailyLog).order_by(DailyLog.date)
    if start is not None:
        query = query.where(DailyLog.date >= start)
    if end is not None:
        query = query.where(DailyLog.date <= end)
    return session.exec(query).all()


@router.get("/{log_id}", response_model=DailyLogRead)
def get_daily_log(log_id: int, session: SessionDep) -> DailyLog:
    return get_or_404(session, DailyLog, log_id)


@router.patch("/{log_id}", response_model=DailyLogRead)
def update_daily_log(log_id: int, data: DailyLogUpdate, session: SessionDep) -> DailyLog:
    """Change only the fields sent, e.g. ``{"weight_kg": 81.9}``."""
    log = get_or_404(session, DailyLog, log_id)
    changes = data.model_dump(exclude_unset=True)  # only what the client actually sent
    if "date" in changes and changes["date"] != log.date:
        ensure_date_is_free(session, changes["date"])
    log.sqlmodel_update(changes)
    session.add(log)
    session.commit()
    session.refresh(log)
    return log


@router.delete("/{log_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_daily_log(log_id: int, session: SessionDep) -> None:
    session.delete(get_or_404(session, DailyLog, log_id))
    session.commit()
