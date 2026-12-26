"""The FastAPI application: the single entry point for the frontend and the AI coach."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from fitcoach import __version__
from fitcoach.api.routers import daily_logs, meals, workouts
from fitcoach.config import settings

app = FastAPI(
    title="FitCoach API",
    version=__version__,
    description="Log weight, workouts and meals; get forecasts and coaching.",
)

# CORS: browsers block a page on one origin (http://localhost:3000) from reading
# answers from another (http://127.0.0.1:8000) unless the API says that page is
# allowed. This middleware adds those "allowed" headers, for our own websites only.
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_methods=["GET", "POST", "PATCH", "DELETE"],
    allow_headers=["Content-Type"],
)

# Plug in each group of endpoints.
app.include_router(daily_logs.router)
app.include_router(meals.router)
app.include_router(workouts.router)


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
