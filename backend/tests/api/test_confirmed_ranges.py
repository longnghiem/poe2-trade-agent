import uuid
from typing import Any

import pytest
from fastapi.testclient import TestClient

from tests.utils import register_and_login

CONFIRMED_URL = "/api/v1/utils/confirmed-candidate"
RITE_OF_PASSAGE = {
    "league": "Runes of Aldur",
    "item_name": "Rite of Passage Golden Charm",
    "mod_text": "Possessed by Spirit Of The Cat for (10-20) seconds on use",
    "low_price": 89,
    "high_price": 590,
    "currency": "divine",
    "note": "Primate vs Cat",
}


def create(
    client: TestClient, headers: dict[str, str], **changes: Any
) -> dict[str, Any]:
    """Save Rite of Passage with these fields changed and return the answer's JSON."""
    response = client.post(
        CONFIRMED_URL, json=RITE_OF_PASSAGE | changes, headers=headers
    )
    assert response.status_code == 201
    confirmed: dict[str, Any] = response.json()
    return confirmed


def list_items(client: TestClient, headers: dict[str, str], **params: str) -> list[str]:
    """The item names of the list, in its order."""
    response = client.get(CONFIRMED_URL, params=params, headers=headers)
    assert response.status_code == 200
    return [confirmed["item_name"] for confirmed in response.json()]


def test_create_confirmed_range_returns_201(client: TestClient) -> None:
    headers = register_and_login(client)

    response = client.post(CONFIRMED_URL, json=RITE_OF_PASSAGE, headers=headers)

    assert response.status_code == 201
    confirmed = response.json()
    assert {key: confirmed[key] for key in RITE_OF_PASSAGE} == RITE_OF_PASSAGE
    assert set(confirmed) == set(RITE_OF_PASSAGE) | {"id", "created_at", "updated_at"}


def test_create_confirmed_range_without_currency_and_note_uses_defaults(
    client: TestClient,
) -> None:
    headers = register_and_login(client)
    body = {
        key: value
        for key, value in RITE_OF_PASSAGE.items()
        if key not in ("currency", "note")
    }

    response = client.post(CONFIRMED_URL, json=body, headers=headers)

    assert response.status_code == 201
    assert (response.json()["currency"], response.json()["note"]) == ("divine", None)


def test_list_confirmed_ranges_only_mine(client: TestClient) -> None:
    alice = register_and_login(client, "alice")
    bob = register_and_login(client, "bob")
    create(client, alice, item_name="Headhunter Heavy Belt")
    create(client, bob, item_name="Mageblood Utility Belt")

    assert list_items(client, alice) == ["Headhunter Heavy Belt"]


def test_list_confirmed_ranges_filters_by_league(client: TestClient) -> None:
    headers = register_and_login(client)
    create(client, headers, league="Runes of Aldur", item_name="Headhunter Heavy Belt")
    create(client, headers, league="Standard", item_name="Mageblood Utility Belt")

    assert list_items(client, headers, league="Standard") == ["Mageblood Utility Belt"]
    assert sorted(list_items(client, headers)) == [
        "Headhunter Heavy Belt",
        "Mageblood Utility Belt",
    ]


def test_list_confirmed_ranges_last_changed_first(client: TestClient) -> None:
    headers = register_and_login(client)
    first = create(client, headers, item_name="Headhunter Heavy Belt")
    create(client, headers, item_name="Mageblood Utility Belt")
    assert list_items(client, headers) == [
        "Mageblood Utility Belt",
        "Headhunter Heavy Belt",
    ]

    # Changing the older entry moves it to the top.
    client.put(
        f"{CONFIRMED_URL}/{first['id']}",
        json=RITE_OF_PASSAGE | {"item_name": "Headhunter Heavy Belt"},
        headers=headers,
    )

    assert list_items(client, headers) == [
        "Headhunter Heavy Belt",
        "Mageblood Utility Belt",
    ]


def test_update_confirmed_range_replaces_fields(client: TestClient) -> None:
    headers = register_and_login(client)
    confirmed = create(client, headers)
    new_fields = RITE_OF_PASSAGE | {
        "low_price": 100,
        "high_price": 600,
        "currency": "exalted",
        "note": None,
    }

    response = client.put(
        f"{CONFIRMED_URL}/{confirmed['id']}", json=new_fields, headers=headers
    )

    assert response.status_code == 200
    updated = response.json()
    assert {key: updated[key] for key in new_fields} == new_fields
    assert updated["id"] == confirmed["id"]
    assert updated["created_at"] == confirmed["created_at"]
    assert updated["updated_at"] > confirmed["updated_at"]


def test_delete_confirmed_range_returns_204(client: TestClient) -> None:
    headers = register_and_login(client)
    confirmed = create(client, headers)

    response = client.delete(f"{CONFIRMED_URL}/{confirmed['id']}", headers=headers)

    assert response.status_code == 204
    assert list_items(client, headers) == []


@pytest.mark.parametrize("method", ["PUT", "DELETE"])
def test_other_users_confirmed_range_returns_404(
    client: TestClient, method: str
) -> None:
    alice = register_and_login(client, "alice")
    bob = register_and_login(client, "bob")
    confirmed = create(client, alice)

    response = client.request(
        method,
        f"{CONFIRMED_URL}/{confirmed['id']}",
        json=RITE_OF_PASSAGE | {"high_price": 1},
        headers=bob,
    )

    assert response.status_code == 404
    assert response.json() == {"detail": "Price range not found"}
    [kept] = client.get(CONFIRMED_URL, headers=alice).json()
    assert kept["high_price"] == RITE_OF_PASSAGE["high_price"]


def test_update_unknown_confirmed_range_returns_404(client: TestClient) -> None:
    headers = register_and_login(client)

    response = client.put(
        f"{CONFIRMED_URL}/{uuid.uuid4()}", json=RITE_OF_PASSAGE, headers=headers
    )

    assert response.status_code == 404


@pytest.mark.parametrize(
    "changes",
    [
        {"low_price": 700},
        {"low_price": -1},
        {"currency": "mirror"},
        {"league": ""},
        {"mod_text": "x" * 301},
    ],
    ids=[
        "low above high",
        "negative price",
        "unknown currency",
        "no league",
        "long mod",
    ],
)
def test_create_confirmed_range_invalid_returns_422(
    client: TestClient, changes: dict[str, Any]
) -> None:
    headers = register_and_login(client)

    response = client.post(
        CONFIRMED_URL, json=RITE_OF_PASSAGE | changes, headers=headers
    )

    assert response.status_code == 422
    assert list_items(client, headers) == []


def test_update_confirmed_range_low_above_high_returns_422(client: TestClient) -> None:
    headers = register_and_login(client)
    confirmed = create(client, headers)

    response = client.put(
        f"{CONFIRMED_URL}/{confirmed['id']}",
        json=RITE_OF_PASSAGE | {"low_price": 700},
        headers=headers,
    )

    assert response.status_code == 422
    assert "The low price can't be higher than the high price" in response.text


@pytest.mark.parametrize(
    ("method", "path"),
    [
        ("GET", ""),
        ("POST", ""),
        ("PUT", f"/{uuid.uuid4()}"),
        ("DELETE", f"/{uuid.uuid4()}"),
    ],
)
def test_confirmed_ranges_without_token_returns_401(
    client: TestClient, method: str, path: str
) -> None:
    response = client.request(method, f"{CONFIRMED_URL}{path}", json=RITE_OF_PASSAGE)

    assert response.status_code == 401
