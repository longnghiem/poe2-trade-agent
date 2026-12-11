import uuid
from typing import Any

import pytest
from fastapi.testclient import TestClient

from tests.utils import register_and_login

NOTES_URL = "/api/v1/notes"
LEVELING = {
    "title": "Leveling",
    "body": "## Act 1\n- At level 20: [leveling boots](template:abc)",
}


def create(
    client: TestClient, headers: dict[str, str], title: str = "Leveling"
) -> dict[str, Any]:
    """Create a note with this title and return the answer's JSON."""
    response = client.post(NOTES_URL, json=LEVELING | {"title": title}, headers=headers)
    assert response.status_code == 201
    note: dict[str, Any] = response.json()
    return note


def list_titles(client: TestClient, headers: dict[str, str]) -> list[str]:
    response = client.get(NOTES_URL, headers=headers)
    assert response.status_code == 200
    return [note["title"] for note in response.json()]


def test_create_note_returns_note(client: TestClient) -> None:
    headers = register_and_login(client)

    response = client.post(NOTES_URL, json=LEVELING, headers=headers)

    assert response.status_code == 201
    note = response.json()
    assert note["title"] == LEVELING["title"]
    assert note["body"] == LEVELING["body"]
    assert set(note) == {"id", "title", "body", "created_at", "updated_at"}


def test_create_note_without_body_returns_empty_body(client: TestClient) -> None:
    headers = register_and_login(client)

    response = client.post(NOTES_URL, json={"title": "Later"}, headers=headers)

    assert response.status_code == 201
    assert response.json()["body"] == ""


def test_list_notes_returns_only_mine(client: TestClient) -> None:
    alice = register_and_login(client, "alice")
    bob = register_and_login(client, "bob")
    create(client, alice, "Alice's note")
    create(client, bob, "Bob's note")

    assert list_titles(client, alice) == ["Alice's note"]


def test_list_notes_sorted_by_title(client: TestClient) -> None:
    headers = register_and_login(client)
    for title in ["Maps", "Act 1", "Leveling"]:
        create(client, headers, title)

    assert list_titles(client, headers) == ["Act 1", "Leveling", "Maps"]


def test_update_note_replaces_title_and_body(client: TestClient) -> None:
    headers = register_and_login(client)
    note = create(client, headers)

    response = client.put(
        f"{NOTES_URL}/{note['id']}",
        json={"title": "Act 2", "body": "Buy a bow"},
        headers=headers,
    )

    assert response.status_code == 200
    updated = response.json()
    assert (updated["title"], updated["body"]) == ("Act 2", "Buy a bow")
    assert updated["created_at"] == note["created_at"]
    assert updated["updated_at"] > note["updated_at"]
    assert list_titles(client, headers) == ["Act 2"]


def test_delete_note_removes_it(client: TestClient) -> None:
    headers = register_and_login(client)
    note = create(client, headers)

    response = client.delete(f"{NOTES_URL}/{note['id']}", headers=headers)

    assert response.status_code == 204
    assert list_titles(client, headers) == []


@pytest.mark.parametrize("method", ["PUT", "DELETE"])
def test_other_users_note_returns_404(client: TestClient, method: str) -> None:
    alice = register_and_login(client, "alice")
    bob = register_and_login(client, "bob")
    note = create(client, alice)

    response = client.request(
        method,
        f"{NOTES_URL}/{note['id']}",
        json={"title": "Bob was here"},
        headers=bob,
    )

    assert response.status_code == 404
    assert response.json() == {"detail": "Note not found"}
    assert list_titles(client, alice) == ["Leveling"]


def test_update_unknown_note_returns_404(client: TestClient) -> None:
    headers = register_and_login(client)

    response = client.put(f"{NOTES_URL}/{uuid.uuid4()}", json=LEVELING, headers=headers)

    assert response.status_code == 404


@pytest.mark.parametrize(
    "body",
    [
        {"title": ""},
        {"title": "x" * 101},
        {"title": "Long", "body": "x" * 20_001},
    ],
    ids=["empty title", "title too long", "body too long"],
)
def test_create_note_invalid_returns_422(
    client: TestClient, body: dict[str, str]
) -> None:
    headers = register_and_login(client)

    response = client.post(NOTES_URL, json=body, headers=headers)

    assert response.status_code == 422
    assert list_titles(client, headers) == []


@pytest.mark.parametrize(
    ("method", "path"),
    [
        ("GET", ""),
        ("POST", ""),
        ("PUT", f"/{uuid.uuid4()}"),
        ("DELETE", f"/{uuid.uuid4()}"),
    ],
)
def test_notes_without_token_returns_401(
    client: TestClient, method: str, path: str
) -> None:
    response = client.request(method, NOTES_URL + path, json=LEVELING)

    assert response.status_code == 401
