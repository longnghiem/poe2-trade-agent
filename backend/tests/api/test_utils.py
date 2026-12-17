from datetime import UTC, datetime

import pytest
from fastapi.testclient import TestClient
from sqlmodel import Session

from app.api.routes import utils as utils_routes
from app.models import (
    CurrencyRatios,
    PriceRangeCandidate,
    UniquePrice,
    UniqueType,
    UtilsLinks,
)
from app.services.poe_ninja import MarketDataUnavailableError
from tests.utils import register_and_login

RATIOS_URL = "/api/v1/utils/ratios"
REFRESH_URL = "/api/v1/utils/ratios/refresh"
LINKS_URL = "/api/v1/utils/links"
UNIQUES_URL = "/api/v1/utils/uniques"
CANDIDATES_URL = "/api/v1/utils/candidates"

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


def test_uniques_returns_prices(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    asked: list[tuple[str, UniqueType]] = []
    redbeak = UniquePrice(
        item_name="Redbeak Shortsword",
        name="Redbeak",
        base_type="Shortsword",
        price_divine=2.0,
        listing_count=12,
        market_value=24.0,
    )

    def get_unique_prices(league: str, unique_type: UniqueType) -> list[UniquePrice]:
        asked.append((league, unique_type))
        return [redbeak]

    monkeypatch.setattr(utils_routes, "get_unique_prices", get_unique_prices)

    response = client.get(
        UNIQUES_URL,
        params={"league": "Runes of Aldur", "type": "UniqueWeapons"},
        headers=register_and_login(client),
    )

    assert response.status_code == 200
    assert response.json() == [
        {
            "item_name": "Redbeak Shortsword",
            "name": "Redbeak",
            "base_type": "Shortsword",
            "icon": None,
            "price_divine": 2.0,
            "listing_count": 12,
            "market_value": 24.0,
            "change_7d": None,
        }
    ]
    assert asked == [("Runes of Aldur", "UniqueWeapons")]


@pytest.mark.parametrize("params", [{"type": "Rares"}, {}], ids=["unknown", "missing"])
def test_uniques_bad_type_returns_422(
    client: TestClient, monkeypatch: pytest.MonkeyPatch, params: dict[str, str]
) -> None:
    asked: list[str] = []
    monkeypatch.setattr(
        utils_routes,
        "get_unique_prices",
        lambda league, unique_type: asked.append(unique_type),
    )

    response = client.get(
        UNIQUES_URL,
        params={"league": "Standard", **params},
        headers=register_and_login(client),
    )

    assert response.status_code == 422
    assert asked == []


def test_uniques_unavailable_returns_503(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    def uniques_unavailable(league: str, unique_type: UniqueType) -> list[UniquePrice]:
        raise MarketDataUnavailableError(f"No {unique_type} for {league}")

    monkeypatch.setattr(utils_routes, "get_unique_prices", uniques_unavailable)

    response = client.get(
        UNIQUES_URL,
        params={"league": "Standard", "type": "UniqueWeapons"},
        headers=register_and_login(client),
    )

    assert response.status_code == 503
    assert response.json()["detail"] == utils_routes.UNIQUES_UNAVAILABLE


def test_candidates_returns_candidates(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    asked: list[str] = []
    candidate = PriceRangeCandidate(
        item_name="Headhunter Heavy Belt",
        name="Headhunter",
        unique_type="UniqueAccessories",
        mod_text="+(10-20) to Strength",
        roll_low=10,
        roll_high=20,
        score=2.0,
        price_divine=364.0,
        listing_count=8,
        worst_url="https://www.pathofexile.com/trade2/search/poe2/Standard?q=worst",
        best_url="https://www.pathofexile.com/trade2/search/poe2/Standard?q=best",
        worst_max=12,
        best_min=18,
    )

    def find_candidates(_session: Session, league: str) -> list[PriceRangeCandidate]:
        asked.append(league)
        return [candidate]

    monkeypatch.setattr(utils_routes, "find_candidates", find_candidates)

    response = client.get(
        CANDIDATES_URL,
        params={"league": "Runes of Aldur"},
        headers=register_and_login(client),
    )

    assert response.status_code == 200
    assert response.json() == [
        {
            "item_name": "Headhunter Heavy Belt",
            "name": "Headhunter",
            "unique_type": "UniqueAccessories",
            "mod_text": "+(10-20) to Strength",
            "roll_low": 10,
            "roll_high": 20,
            "score": 2.0,
            "price_divine": 364.0,
            "listing_count": 8,
            "worst_url": "https://www.pathofexile.com/trade2/search/poe2/Standard?q=worst",
            "best_url": "https://www.pathofexile.com/trade2/search/poe2/Standard?q=best",
            "worst_max": 12,
            "best_min": 18,
        }
    ]
    assert asked == ["Runes of Aldur"]


def test_candidates_unavailable_returns_503(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    def candidates_unavailable(
        _session: Session, league: str
    ) -> list[PriceRangeCandidate]:
        raise MarketDataUnavailableError(f"No UniqueWeapons for {league}")

    monkeypatch.setattr(utils_routes, "find_candidates", candidates_unavailable)

    response = client.get(
        CANDIDATES_URL,
        params={"league": "Standard"},
        headers=register_and_login(client),
    )

    assert response.status_code == 503
    assert response.json()["detail"] == utils_routes.UNIQUES_UNAVAILABLE


@pytest.mark.parametrize("url", [RATIOS_URL, LINKS_URL, CANDIDATES_URL])
def test_utils_without_league_returns_422(client: TestClient, url: str) -> None:
    response = client.get(url, headers=register_and_login(client))

    assert response.status_code == 422


@pytest.mark.parametrize(
    ("method", "url"),
    [
        ("GET", RATIOS_URL),
        ("POST", REFRESH_URL),
        ("GET", LINKS_URL),
        ("GET", UNIQUES_URL),
        ("GET", CANDIDATES_URL),
    ],
)
def test_utils_without_token_returns_401(
    client: TestClient, method: str, url: str
) -> None:
    response = client.request(
        method, url, params={"league": "Standard", "type": "UniqueWeapons"}
    )

    assert response.status_code == 401
