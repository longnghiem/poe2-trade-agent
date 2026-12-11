from datetime import UTC, datetime, timedelta

import httpx
import pytest

from app.models import CurrencyRatios
from app.services import poe_ninja
from app.services.poe_ninja import (
    EXCHANGE_URL,
    INDEX_STATE_URL,
    IndexCache,
    MarketDataUnavailableError,
    fetch_ratios,
    get_challenge_league,
    get_ratios,
    get_utils_links,
    refresh_ratios,
)

INDEX_REQUEST = httpx.Request("GET", INDEX_STATE_URL)
EXCHANGE_REQUEST = httpx.Request("GET", EXCHANGE_URL)
# Shortened answers in the shape poe.ninja gives. The league list is the one from during Runes of Aldur.
INDEX_ANSWER = httpx.Response(
    200,
    json={
        "economyLeagues": [
            {"name": "Standard", "url": "standard", "hardcore": False},
            {"name": "Hardcore", "url": "hardcore", "hardcore": True},
            {"name": "Runes of Aldur", "url": "runesofaldur", "hardcore": False},
            {"name": "HC Runes of Aldur", "url": "runesofaldurhc", "hardcore": True},
        ],
        "oldEconomyLeagues": [
            {"name": "Forbidden Rites", "url": "forbiddenrites", "hardcore": False},
        ],
    },
    request=INDEX_REQUEST,
)
# poe.ninja's league list between two leagues.
BETWEEN_LEAGUES_ANSWER = httpx.Response(
    200,
    json={
        "economyLeagues": [
            {"name": "Standard", "url": "standard", "hardcore": False},
            {"name": "Hardcore", "url": "hardcore", "hardcore": True},
        ],
        "oldEconomyLeagues": [
            {"name": "Runes of Aldur", "url": "runesofaldur", "hardcore": False},
        ],
    },
    request=INDEX_REQUEST,
)
EXCHANGE_ANSWER = httpx.Response(
    200,
    json={
        "core": {
            "items": [],
            "rates": {"exalted": 538.3, "chaos": 5.13},
            "primary": "divine",
            "secondary": "chaos",
        },
        "lines": [],
        "items": [],
    },
    request=EXCHANGE_REQUEST,
)


@pytest.fixture(autouse=True)
def empty_caches(monkeypatch: pytest.MonkeyPatch) -> None:
    """Start every test with nothing cached."""
    monkeypatch.setattr(poe_ninja, "index_cache", IndexCache())
    monkeypatch.setattr(poe_ninja, "ratio_cache", {})


def fake_poe_ninja(
    monkeypatch: pytest.MonkeyPatch, answers: dict[str, httpx.Response]
) -> list[tuple[str, object]]:
    """Make httpx.get answer by URL instead of calling poe.ninja. Returns the calls made: (URL, query parameters)."""
    calls: list[tuple[str, object]] = []

    def get(url: str, **kwargs: object) -> httpx.Response:
        calls.append((url, kwargs.get("params")))
        return answers[url]

    monkeypatch.setattr(httpx, "get", get)
    return calls


def poe_ninja_unreachable(*_args: object, **_kwargs: object) -> httpx.Response:
    raise httpx.ConnectError("poe.ninja is unreachable")


def cached_ratios(age: timedelta) -> CurrencyRatios:
    """Ratios for Standard, read `age` ago, put in the cache."""
    ratios = CurrencyRatios(
        league="Standard",
        divine_to_exalted=1000,
        exalted_to_divine=0.001,
        divine_to_chaos=5,
        chaos_to_divine=0.2,
        exalted_to_chaos=0.005,
        chaos_to_exalted=200,
        fetched_at=datetime.now(UTC) - age,
    )
    poe_ninja.ratio_cache["Standard"] = ratios
    return ratios


def test_fetch_ratios_returns_both_ways(monkeypatch: pytest.MonkeyPatch) -> None:
    calls = fake_poe_ninja(monkeypatch, {EXCHANGE_URL: EXCHANGE_ANSWER})

    ratios = fetch_ratios("Runes of Aldur")

    assert calls == [(EXCHANGE_URL, {"league": "Runes of Aldur", "type": "Currency"})]
    assert ratios.league == "Runes of Aldur"
    # 1 / 538.3, 1 / 5.13, 5.13 / 538.3 and 538.3 / 5.13, to five digits.
    assert ratios.divine_to_exalted == pytest.approx(538.3)
    assert ratios.exalted_to_divine == pytest.approx(0.0018577, rel=1e-4)
    assert ratios.divine_to_chaos == pytest.approx(5.13)
    assert ratios.chaos_to_divine == pytest.approx(0.19493, rel=1e-4)
    assert ratios.exalted_to_chaos == pytest.approx(0.0095300, rel=1e-4)
    assert ratios.chaos_to_exalted == pytest.approx(104.93, rel=1e-4)
    assert poe_ninja.ratio_cache["Runes of Aldur"] == ratios


def bad_exchange_answer(core: object) -> httpx.Response:
    return httpx.Response(
        200, json={"core": core, "lines": [], "items": []}, request=EXCHANGE_REQUEST
    )


@pytest.mark.parametrize(
    "answer",
    [
        httpx.Response(503, text="Service Unavailable", request=EXCHANGE_REQUEST),
        httpx.Response(200, text="<html>Blocked</html>", request=EXCHANGE_REQUEST),
        # poe.ninja's real answer for a league it doesn't track.
        bad_exchange_answer(
            {"items": [], "rates": {}, "primary": "chaos", "secondary": "divine"}
        ),
        # Rates for 1 Exalted Orb instead of 1 Divine Orb.
        bad_exchange_answer(
            {"rates": {"exalted": 1, "chaos": 0.0095}, "primary": "exalted"}
        ),
        bad_exchange_answer({"rates": {"exalted": 538.3}, "primary": "divine"}),
        bad_exchange_answer(
            {"rates": {"exalted": 0, "chaos": 5.13}, "primary": "divine"}
        ),
    ],
)
def test_fetch_ratios_bad_answer_raises_and_logs(
    monkeypatch: pytest.MonkeyPatch,
    caplog: pytest.LogCaptureFixture,
    answer: httpx.Response,
) -> None:
    fake_poe_ninja(monkeypatch, {EXCHANGE_URL: answer})

    with pytest.raises(MarketDataUnavailableError):
        fetch_ratios("Standard")

    assert "Could not load currency ratios for Standard" in caplog.text
    assert poe_ninja.ratio_cache == {}


def test_get_ratios_cached_does_not_ask_poe_ninja(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    ratios = cached_ratios(timedelta(hours=2))
    monkeypatch.setattr(
        httpx, "get", lambda *args, **kwargs: pytest.fail("poe.ninja was called")
    )

    assert get_ratios("Standard") == ratios


def test_get_ratios_nothing_cached_asks_poe_ninja(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    fake_poe_ninja(monkeypatch, {EXCHANGE_URL: EXCHANGE_ANSWER})

    assert get_ratios("Standard").divine_to_exalted == pytest.approx(538.3)


def test_refresh_ratios_within_a_minute_uses_cache(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    ratios = cached_ratios(timedelta(seconds=30))
    monkeypatch.setattr(
        httpx, "get", lambda *args, **kwargs: pytest.fail("poe.ninja was called")
    )

    assert refresh_ratios("Standard") == ratios


def test_refresh_ratios_after_a_minute_asks_again(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    cached_ratios(timedelta(seconds=61))
    fake_poe_ninja(monkeypatch, {EXCHANGE_URL: EXCHANGE_ANSWER})

    assert refresh_ratios("Standard").divine_to_exalted == pytest.approx(538.3)
    assert poe_ninja.ratio_cache["Standard"].divine_to_exalted == pytest.approx(538.3)


def test_refresh_ratios_poe_ninja_down_returns_cached_ratios(
    monkeypatch: pytest.MonkeyPatch, caplog: pytest.LogCaptureFixture
) -> None:
    ratios = cached_ratios(timedelta(minutes=5))
    monkeypatch.setattr(httpx, "get", poe_ninja_unreachable)

    assert refresh_ratios("Standard") == ratios
    assert "Could not load currency ratios for Standard" in caplog.text


def test_refresh_ratios_poe_ninja_down_nothing_cached_raises(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setattr(httpx, "get", poe_ninja_unreachable)

    with pytest.raises(MarketDataUnavailableError):
        refresh_ratios("Standard")


def test_get_challenge_league_skips_standard_and_hardcore(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    fake_poe_ninja(monkeypatch, {INDEX_STATE_URL: INDEX_ANSWER})

    assert get_challenge_league() == "Runes of Aldur"


def test_get_challenge_league_between_leagues_returns_none(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    fake_poe_ninja(monkeypatch, {INDEX_STATE_URL: BETWEEN_LEAGUES_ANSWER})

    assert get_challenge_league() is None


def test_get_challenge_league_within_an_hour_uses_cache(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    calls = fake_poe_ninja(monkeypatch, {INDEX_STATE_URL: INDEX_ANSWER})
    get_challenge_league()

    get_challenge_league()

    assert len(calls) == 1


def test_get_utils_links_known_league_uses_slug(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    fake_poe_ninja(monkeypatch, {INDEX_STATE_URL: INDEX_ANSWER})

    links = get_utils_links("HC Runes of Aldur")

    assert (
        links.poe_ninja_url
        == "https://poe.ninja/poe2/economy/runesofaldurhc/unique-weapons"
    )
    assert links.craft_of_exile_url == "https://beta.craftofexile.com/?game=poe2"


def test_get_utils_links_unknown_league_links_economy_page(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    fake_poe_ninja(monkeypatch, {INDEX_STATE_URL: INDEX_ANSWER})

    links = get_utils_links("Some Private League")

    assert links.poe_ninja_url == "https://poe.ninja/poe2/economy"


def test_get_utils_links_poe_ninja_down_links_economy_page_and_logs(
    monkeypatch: pytest.MonkeyPatch, caplog: pytest.LogCaptureFixture
) -> None:
    monkeypatch.setattr(httpx, "get", poe_ninja_unreachable)

    links = get_utils_links("Standard")

    assert links.poe_ninja_url == "https://poe.ninja/poe2/economy"
    assert "Could not refresh the league list from poe.ninja" in caplog.text
