"""CORS rules, and a guard that frontend/openapi.json matches the real API."""

from fastapi.testclient import TestClient

from fitcoach.api.export_openapi import OUTPUT, render
from fitcoach.api.main import app

client = TestClient(app)


def preflight(origin: str):
    """What a browser sends before a cross-origin POST: "may I do this?" """
    return client.options(
        "/daily-logs",
        headers={
            "Origin": origin,
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "Content-Type",
        },
    )


def test_our_website_is_allowed() -> None:
    response = preflight("http://localhost:3000")

    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == "http://localhost:3000"


def test_other_websites_are_not_allowed() -> None:
    response = preflight("https://evil.example")

    assert "access-control-allow-origin" not in response.headers


def test_openapi_file_is_up_to_date() -> None:
    """Fails if an endpoint changed but the file the frontend uses wasn't regenerated.
    Fix: uv run python -m fitcoach.api.export_openapi (then npm run api:types)."""
    assert OUTPUT.read_text() == render()
