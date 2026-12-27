"""API tests for /workouts, which are saved together with their sets."""

from fastapi.testclient import TestClient
from sqlmodel import Session, select

from fitcoach.db.models import WorkoutSet

PUSH_DAY = {
    "date": "2026-12-10",
    "kind": "strength",
    "activity": "push day",
    "duration_min": 58,
    "sets": [
        {"exercise": "bench press", "set_no": 1, "reps": 8, "weight_kg": 60},
        {"exercise": "bench press", "set_no": 2, "reps": 8, "weight_kg": 60},
        {"exercise": "dips", "set_no": 1, "reps": 12},
    ],
}


def test_create_workout_with_sets(client: TestClient) -> None:
    response = client.post("/workouts", json=PUSH_DAY)

    assert response.status_code == 201
    workout = response.json()
    assert [s["exercise"] for s in workout["sets"]] == ["bench press", "bench press", "dips"]
    assert workout["sets"][2]["weight_kg"] is None  # bodyweight


def test_cardio_without_sets(client: TestClient) -> None:
    run = {"date": "2026-12-11", "kind": "cardio", "activity": "running", "duration_min": 30}

    workout = client.post("/workouts", json={**run, "distance_km": 5.2}).json()

    assert workout["sets"] == []
    assert workout["distance_km"] == 5.2


def test_list_includes_sets(client: TestClient) -> None:
    client.post("/workouts", json=PUSH_DAY)

    workouts = client.get("/workouts").json()

    assert len(workouts) == 1
    assert len(workouts[0]["sets"]) == 3


def test_bad_set_rejects_the_whole_workout(client: TestClient) -> None:
    bad = {**PUSH_DAY, "sets": [{"exercise": "squat", "set_no": 0, "reps": 5}]}

    assert client.post("/workouts", json=bad).status_code == 422
    assert client.get("/workouts").json() == []  # nothing half-saved


def test_patch_keeps_sets_and_delete_removes_them(client: TestClient) -> None:
    workout = client.post("/workouts", json=PUSH_DAY).json()

    patched = client.patch(f"/workouts/{workout['id']}", json={"duration_min": 62}).json()
    status = client.delete(f"/workouts/{workout['id']}").status_code

    assert patched["duration_min"] == 62
    assert len(patched["sets"]) == 3
    assert status == 204
    assert client.get(f"/workouts/{workout['id']}").status_code == 404


def test_patch_with_sets_replaces_them(client: TestClient, session: Session) -> None:
    workout = client.post("/workouts", json=PUSH_DAY).json()
    new_sets = [
        {"exercise": "squat", "set_no": 1, "reps": 5, "weight_kg": 90},
        {"exercise": "squat", "set_no": 2, "reps": 5, "weight_kg": 95},
    ]

    patched = client.patch(f"/workouts/{workout['id']}", json={"sets": new_sets}).json()

    assert [s["weight_kg"] for s in patched["sets"]] == [90, 95]
    assert patched["activity"] == "push day"  # not sent, so not changed
    assert len(session.exec(select(WorkoutSet)).all()) == 2  # old rows are really gone


def test_patch_rejects_null_sets(client: TestClient) -> None:
    workout = client.post("/workouts", json=PUSH_DAY).json()

    assert client.patch(f"/workouts/{workout['id']}", json={"sets": None}).status_code == 422
