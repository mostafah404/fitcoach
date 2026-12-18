"""Small building blocks shared by every router."""

from typing import Annotated

from fastapi import Depends, HTTPException, status
from sqlmodel import Session, SQLModel

from fitcoach.db.session import get_session

# "SessionDep" in an endpoint's parameters means: FastAPI, call get_session() and give
# me the database session it yields. Writing it once here keeps every endpoint short.
SessionDep = Annotated[Session, Depends(get_session)]


def get_or_404[T: SQLModel](session: Session, table: type[T], row_id: int) -> T:
    """Load one row by its id, or stop the request with "404 Not Found".

    ``[T: SQLModel]`` makes it generic: pass the DailyLog table and you get a DailyLog
    back, pass Meal and you get a Meal, so the editor knows the exact type.
    """
    row = session.get(table, row_id)
    if row is None:
        name = table.__tablename__.replace("_", " ")  # "daily_log" -> "daily log"
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"No {name} with id {row_id}.")
    return row
