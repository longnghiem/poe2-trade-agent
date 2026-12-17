import time

import httpx
import pytest

from app.services import unique_prices
from app.services.poe_ninja import MarketDataUnavailableError
from app.services.unique_prices import (
    CACHE_SECONDS,
    OVERVIEW_URL,
    CachedLines,
    get_unique_lines,
    get_unique_prices,
    strip_markup,
)

OVERVIEW_REQUEST = httpx.Request("GET", OVERVIEW_URL)
# A shortened answer in the shape poe.ninja gives: two unique weapons, priced in Divine Orbs.
CORE = {"rates": {"exalted": 114.8, "chaos": 21.42}, "primary": "divine"}
REDBEAK = {
    "itemId": "Redbeak Shortsword",
    "name": "Redbeak",
    "baseType": "Shortsword",
    "icon": "https://web.poecdn.com/redbeak.png",
    "primaryValue": 2.0,
    "listingCount": 12,
    "sparkLine": {"totalChange": 12.34, "data": [0, 5.1, 12.34]},
    "explicitModifiers": [
        {"text": "10% increased [Attack] Speed", "optional": False},
        {"text": "+(10-20) to [Strength|Strength]", "optional": False},
    ],
}
QUILL_RAIN = {
    "itemId": "Quill Rain Shortbow",
    "name": "Quill Rain",
    "baseType": "Shortbow",
    "primaryValue": 0.04,
    "listingCount": 1974,
    "sparkLine": {"totalChange": None, "data": []},
    "explicitModifiers": [],
}
OVERVIEW_ANSWER = httpx.Response(
    200, json={"core": CORE, "lines": [REDBEAK, QUILL_RAIN]}, request=OVERVIEW_REQUEST
)


@pytest.fixture(autouse=True)
def empty_cache(monkeypatch: pytest.MonkeyPatch) -> None:
    """Start every test with nothing cached."""
    monkeypatch.setattr(unique_prices, "unique_cache", {})


def fake_poe_ninja(
    monkeypatch: pytest.MonkeyPatch, answer: httpx.Response
) -> list[object]:
    """Make httpx.get give `answer` instead of calling poe.ninja. Returns the query parameters of each call."""
    calls: list[object] = []

    def get(url: str, **kwargs: object) -> httpx.Response:
        assert url == OVERVIEW_URL
        calls.append(kwargs.get("params"))
        return answer

    monkeypatch.setattr(httpx, "get", get)
    return calls


def poe_ninja_unreachable(*_args: object, **_kwargs: object) -> httpx.Response:
    raise httpx.ConnectError("poe.ninja is unreachable")


@pytest.mark.parametrize(
    ("text", "shown"),
    [
        (
            "[PlayerPossessed|Possessed] by [SpiritOfTheBearPossessedPlayer|Spirit Of The Bear] for (10-20) seconds"
            " on use",
            "Possessed by Spirit Of The Bear for (10-20) seconds on use",
        ),
        ("10% increased [Attack] Speed", "10% increased Attack Speed"),
        (
            "+(10-15)% to all [ElementalDamage|Elemental] [Resistances]",
            "+(10-15)% to all Elemental Resistances",
        ),
        ("+(20-40) to Strength", "+(20-40) to Strength"),
    ],
    ids=["tag_with_text", "plain_tag", "both_kinds", "no_tags"],
)
def test_strip_markup(text: str, shown: str) -> None:
    assert strip_markup(text) == shown


def test_get_unique_lines_reads_fields(monkeypatch: pytest.MonkeyPatch) -> None:
    calls = fake_poe_ninja(monkeypatch, OVERVIEW_ANSWER)

    redbeak, quill_rain = get_unique_lines("Runes of Aldur", "UniqueWeapons")

    assert calls == [{"league": "Runes of Aldur", "type": "UniqueWeapons"}]
    assert redbeak.price.model_dump() == {
        "item_name": "Redbeak Shortsword",
        "name": "Redbeak",
        "base_type": "Shortsword",
        "icon": "https://web.poecdn.com/redbeak.png",
        "price_divine": 2.0,
        "listing_count": 12,
        "market_value": 24.0,
        "change_7d": 12.34,
    }
    assert redbeak.explicit_mods == (
        "10% increased Attack Speed",
        "+(10-20) to Strength",
    )
    assert quill_rain.price.icon is None
    assert quill_rain.price.change_7d is None
    assert quill_rain.explicit_mods == ()


def test_get_unique_prices_highest_market_value_first(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    fake_poe_ninja(monkeypatch, OVERVIEW_ANSWER)

    prices = get_unique_prices("Runes of Aldur", "UniqueWeapons")

    # Quill Rain: 0.04 × 1974 = 78.96; Redbeak: 2.0 × 12 = 24.0.
    assert [price.item_name for price in prices] == [
        "Quill Rain Shortbow",
        "Redbeak Shortsword",
    ]
    assert prices[0].market_value == pytest.approx(78.96)


def test_get_unique_prices_no_lines_returns_empty_list(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    # Standard has no unique prices; for an unknown league poe.ninja also leaves out "core".
    fake_poe_ninja(
        monkeypatch, httpx.Response(200, json={"lines": []}, request=OVERVIEW_REQUEST)
    )

    assert get_unique_prices("Standard", "UniqueWeapons") == []


def test_get_unique_lines_within_an_hour_uses_cache(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    calls = fake_poe_ninja(monkeypatch, OVERVIEW_ANSWER)

    first = get_unique_lines("Runes of Aldur", "UniqueWeapons")
    second = get_unique_lines("Runes of Aldur", "UniqueWeapons")
    get_unique_lines("Runes of Aldur", "UniqueArmours")

    assert second == first
    # Each category is asked once; the armours are a new question.
    assert calls == [
        {"league": "Runes of Aldur", "type": "UniqueWeapons"},
        {"league": "Runes of Aldur", "type": "UniqueArmours"},
    ]


@pytest.mark.parametrize(
    "answer",
    [
        httpx.Response(404, text="Not Found", request=OVERVIEW_REQUEST),
        httpx.Response(200, text="<html>Maintenance</html>", request=OVERVIEW_REQUEST),
        httpx.Response(
            200,
            json={"core": CORE, "lines": [{**REDBEAK, "primaryValue": None}]},
            request=OVERVIEW_REQUEST,
        ),
        # A hardcore league: the prices are in Exalted Orbs.
        httpx.Response(
            200,
            json={"core": {**CORE, "primary": "exalted"}, "lines": [REDBEAK]},
            request=OVERVIEW_REQUEST,
        ),
    ],
    ids=["not_found", "html", "line_without_price", "prices_in_exalted"],
)
def test_get_unique_lines_bad_answer_raises_and_logs(
    monkeypatch: pytest.MonkeyPatch,
    caplog: pytest.LogCaptureFixture,
    answer: httpx.Response,
) -> None:
    fake_poe_ninja(monkeypatch, answer)

    with pytest.raises(MarketDataUnavailableError):
        get_unique_lines("Runes of Aldur", "UniqueWeapons")

    assert "Could not load UniqueWeapons for Runes of Aldur" in caplog.text
    assert unique_prices.unique_cache == {}


def test_get_unique_lines_poe_ninja_down_returns_old_lines(
    monkeypatch: pytest.MonkeyPatch, caplog: pytest.LogCaptureFixture
) -> None:
    fake_poe_ninja(monkeypatch, OVERVIEW_ANSWER)
    old_lines = get_unique_lines("Runes of Aldur", "UniqueWeapons")
    # Make the cached lines older than an hour, then take poe.ninja down.
    unique_prices.unique_cache[("Runes of Aldur", "UniqueWeapons")] = CachedLines(
        old_lines, time.monotonic() - CACHE_SECONDS - 1
    )
    monkeypatch.setattr(httpx, "get", poe_ninja_unreachable)

    assert get_unique_lines("Runes of Aldur", "UniqueWeapons") == old_lines
    assert "Could not load UniqueWeapons for Runes of Aldur" in caplog.text
