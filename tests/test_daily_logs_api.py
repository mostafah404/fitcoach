"""API tests for /daily-logs: the full create, read, update, delete cycle."""

from fastapi.testclient import TestClient


def create(client: TestClient, **fields) -> dict:
    body = {"date": "2026-12-10", "weight_kg": 82.4, **fields}
    response = client.post("/daily-logs", json=body)
    assert response.status_code == 201, response.text
    return response.json()


def test_create_returns_the_saved_log(client: TestClient) -> None:
    log = create(client, steps=9500, notes="salty dinner")

    assert log["id"] > 0
    assert log["date"] == "2026-12-10"
    assert log["weight_kg"] == 82.4
    assert log["steps"] == 9500
    assert "created_at" in log


def test_second_log_for_same_date_is_409(client: TestClient) -> None:
    create(client)

    response = client.post("/daily-logs", json={"date": "2026-12-10", "weight_kg": 81.0})

    assert response.status_code == 409
    assert "already a log" in response.json()["detail"]


def test_invalid_weight_is_422(client: TestClient) -> None:
    response = client.post("/daily-logs", json={"date": "2026-12-10", "weight_kg": -3})

    assert response.status_code == 422  # rejected by validation, never reaches the DB


def test_client_cannot_choose_id(client: TestClient) -> None:
    log = create(client, id=999)

    assert log["id"] != 999  # unknown fields like id are ignored on create


def test_list_is_sorted_and_filters_by_date(client: TestClient) -> None:
    for day in ["2026-12-12", "2026-12-10", "2026-12-11"]:
        create(client, date=day)

    all_dates = [log["date"] for log in client.get("/daily-logs").json()]
    some = client.get("/daily-logs", params={"start": "2026-12-11", "end": "2026-12-11"}).json()

    assert all_dates == ["2026-12-10", "2026-12-11", "2026-12-12"]
    assert [log["date"] for log in some] == ["2026-12-11"]


def test_get_one_and_404(client: TestClient) -> None:
    log = create(client)

    assert client.get(f"/daily-logs/{log['id']}").json() == log
    assert client.get("/daily-logs/12345").status_code == 404


def test_patch_changes_only_what_is_sent(client: TestClient) -> None:
    log = create(client, steps=9500)

    response = client.patch(f"/daily-logs/{log['id']}", json={"weight_kg": 81.9})

    assert response.status_code == 200
    assert response.json()["weight_kg"] == 81.9
    assert response.json()["steps"] == 9500  # untouched


def test_patch_can_clear_optional_but_not_required_fields(client: TestClient) -> None:
    log = create(client, notes="typo")

    cleared = client.patch(f"/daily-logs/{log['id']}", json={"notes": None})
    no_date = client.patch(f"/daily-logs/{log['id']}", json={"date": None})

    assert cleared.json()["notes"] is None
    assert no_date.status_code == 422


def test_patch_to_a_taken_date_is_409(client: TestClient) -> None:
    create(client, date="2026-12-10")
    other = create(client, date="2026-12-11")

    response = client.patch(f"/daily-logs/{other['id']}", json={"date": "2026-12-10"})

    assert response.status_code == 409


def test_delete(client: TestClient) -> None:
    log = create(client)

    assert client.delete(f"/daily-logs/{log['id']}").status_code == 204
    assert client.get(f"/daily-logs/{log['id']}").status_code == 404
    assert client.delete(f"/daily-logs/{log['id']}").status_code == 404
