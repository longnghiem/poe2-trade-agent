from datetime import UTC, datetime

import pytest
from fastapi.testclient import TestClient

from app.api.routes import utils as utils_routes
from app.models import CurrencyRatios, UtilsLinks
from app.services.poe_ninja import MarketDataUnavailableError
from tests.utils import register_and_login

RATIOS_URL = "/api/v1/utils/ratios"
REFRESH_URL = "/api/v1/utils/ratios/refresh"
LINKS_URL = "/api/v1/utils/links"

RATIOS = CurrencyRatios(
    league="Standard",
    divine_to_exalted=1000,
    exalted_to_divine=0.001,
    divine_to_chaos=5,
    chaos_to_divine=0.2,
    exalted_to_chaos=0.005,
    chaos_to_exalted=200,
    fetched_at=datetime(2026, 12, 11, 12, 0, tzinfo=UTC),
)


def ratios_unavailable(league: str) -> CurrencyRatios:
    raise MarketDataUnavailableError(f"No currency ratios for {league}")


def test_ratios_returns_ratios(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    asked: list[str] = []

    def get_ratios(league: str) -> CurrencyRatios:
        asked.append(league)
        return RATIOS

    monkeypatch.setattr(utils_routes, "get_ratios", get_ratios)

    response = client.get(
        RATIOS_URL, params={"league": "Standard"}, headers=register_and_login(client)
    )

    assert response.status_code == 200
    assert response.json() == {
        "league": "Standard",
        "divine_to_exalted": 1000,
        "exalted_to_divine": 0.001,
        "divine_to_chaos": 5,
        "chaos_to_divine": 0.2,
        "exalted_to_chaos": 0.005,
        "chaos_to_exalted": 200,
        "fetched_at": "2026-12-11T12:00:00Z",
    }
    assert asked == ["Standard"]


def test_ratios_unavailable_returns_503(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(utils_routes, "get_ratios", ratios_unavailable)

    response = client.get(
        RATIOS_URL, params={"league": "Standard"}, headers=register_and_login(client)
    )

    assert response.status_code == 503
    assert response.json()["detail"] == utils_routes.RATIOS_UNAVAILABLE


def test_ratios_refresh_returns_ratios(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(utils_routes, "refresh_ratios", lambda league: RATIOS)

    response = client.post(
        REFRESH_URL, params={"league": "Standard"}, headers=register_and_login(client)
    )

    assert response.status_code == 200
    assert response.json()["divine_to_exalted"] == 1000


def test_ratios_refresh_unavailable_returns_503(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(utils_routes, "refresh_ratios", ratios_unavailable)

    response = client.post(
        REFRESH_URL, params={"league": "Standard"}, headers=register_and_login(client)
    )

    assert response.status_code == 503


def test_links_returns_links(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    links = UtilsLinks(
        poe_ninja_url="https://poe.ninja/poe2/economy/standard/unique-weapons",
        craft_of_exile_url="https://beta.craftofexile.com/?game=poe2",
    )
    monkeypatch.setattr(utils_routes, "get_utils_links", lambda league: links)

    response = client.get(
        LINKS_URL, params={"league": "Standard"}, headers=register_and_login(client)
    )

    assert response.status_code == 200
    assert response.json() == links.model_dump()


@pytest.mark.parametrize("url", [RATIOS_URL, LINKS_URL])
def test_utils_without_league_returns_422(client: TestClient, url: str) -> None:
    response = client.get(url, headers=register_and_login(client))

    assert response.status_code == 422


@pytest.mark.parametrize(
    ("method", "url"), [("GET", RATIOS_URL), ("POST", REFRESH_URL), ("GET", LINKS_URL)]
)
def test_utils_without_token_returns_401(
    client: TestClient, method: str, url: str
) -> None:
    response = client.request(method, url, params={"league": "Standard"})

    assert response.status_code == 401
