"""The FastAPI application: the single entry point for the frontend and the AI coach."""

from fastapi import FastAPI
from pydantic import BaseModel

from fitcoach import __version__
from fitcoach.config import settings

app = FastAPI(
    title="FitCoach API",
    version=__version__,
    description="Log weight, workouts and meals; get forecasts and coaching.",
)


class HealthResponse(BaseModel):
    """The shape of the /health answer. FastAPI uses it to validate the response and
    to document it at /docs."""

    status: str
    version: str
    demo_mode: bool


@app.get("/health", tags=["system"])
def health() -> HealthResponse:
    """Is the API running? Used by Docker, the hosting platform and monitoring."""
    return HealthResponse(status="ok", version=__version__, demo_mode=settings.demo_mode)
