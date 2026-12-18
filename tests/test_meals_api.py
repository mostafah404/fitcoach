"""API tests for /meals."""

from fastapi.testclient import TestClient

BREAKFAST = {
    "date": "2026-12-10",
    "eaten_at": "08:15",
    "meal_type": "breakfast",
    "description": "2 eggs and a slice of toast",
    "calories": 223,
    "protein_g": 15,
}


def test_create_and_list_meals_in_time_order(client: TestClient) -> None:
    dinner = {**BREAKFAST, "eaten_at": "19:30", "meal_type": "dinner", "description": "rice"}
    client.post("/meals", json=dinner)
    created = client.post("/meals", json=BREAKFAST)

    meals = client.get("/meals", params={"start": "2026-12-10", "end": "2026-12-10"}).json()

    assert created.status_code == 201
    assert created.json()["source"] == "manual"  # default
    assert [m["meal_type"] for m in meals] == ["breakfast", "dinner"]


def test_unknown_meal_type_is_422(client: TestClient) -> None:
    response = client.post("/meals", json={**BREAKFAST, "meal_type": "brunch"})

    assert response.status_code == 422


def test_patch_and_delete_meal(client: TestClient) -> None:
    meal = client.post("/meals", json=BREAKFAST).json()

    patched = client.patch(f"/meals/{meal['id']}", json={"calories": 300})
    deleted = client.delete(f"/meals/{meal['id']}")

    assert patched.json()["calories"] == 300
    assert patched.json()["description"] == BREAKFAST["description"]
    assert deleted.status_code == 204
    assert client.get("/meals").json() == []
