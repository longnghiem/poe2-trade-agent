"""Reads unique item prices from poe.ninja, one category at a time, and keeps them in memory for an hour."""

import logging
import re
import time
from dataclasses import dataclass
from typing import Any

import httpx

from app.models import UniquePrice, UniqueType
from app.services.poe_ninja import (
    POE_NINJA_API,
    TIMEOUT_SECONDS,
    MarketDataUnavailableError,
)

logger = logging.getLogger(__name__)

OVERVIEW_URL = f"{POE_NINJA_API}/economy/stash/current/item/overview"
CACHE_SECONDS = 60 * 60

# poe.ninja marks game terms in mod texts. "[Tag|Shown text]" is shown as "Shown text".
TAG_WITH_TEXT = re.compile(r"\[[^\]|]*\|([^\]]*)\]")
# "[Text]" is shown as "Text".
TAG = re.compile(r"\[([^\]]*)\]")


@dataclass(frozen=True)
class UniqueLine:
    """One poe.ninja line: what the API returns, and the mods the price-range check reads."""

    price: UniquePrice
    # The explicit mods without poe.ninja's markup, e.g. "+(20-40) to Strength".
    explicit_mods: tuple[str, ...]


@dataclass
class CachedLines:
    """One category's lines from the last successful request."""

    lines: list[UniqueLine]
    fetched_at: float


# The last lines read for each (league, category).
unique_cache: dict[tuple[str, UniqueType], CachedLines] = {}


def strip_markup(text: str) -> str:
    """The mod text as the game shows it, e.g. "10% increased [Attack] Speed" → "10% increased Attack Speed"."""
    return TAG.sub(r"\1", TAG_WITH_TEXT.sub(r"\1", text))


def _read_line(line: dict[str, Any]) -> UniqueLine:
    """One line of poe.ninja's answer (parsed JSON, so its values are Any). Raises KeyError, TypeError or ValueError
    if the line has another shape."""
    price = float(line["primaryValue"])
    listings = int(line["listingCount"])
    change = (line.get("sparkLine") or {}).get("totalChange")
    return UniqueLine(
        price=UniquePrice(
            item_name=line["itemId"],
            name=line["name"],
            base_type=line["baseType"],
            icon=line.get("icon"),
            price_divine=price,
            listing_count=listings,
            market_value=price * listings,
            change_7d=float(change) if change is not None else None,
        ),
        explicit_mods=tuple(
            strip_markup(mod["text"]) for mod in line.get("explicitModifiers") or []
        ),
    )


def get_unique_lines(league: str, unique_type: UniqueType) -> list[UniqueLine]:
    """The category's uniques, asked from poe.ninja at most once an hour; the last good lines if it can't be read.

    Raises MarketDataUnavailableError if poe.ninja can't be read and nothing is cached.
    """
    key = (league, unique_type)
    cached = unique_cache.get(key)
    if cached is not None and time.monotonic() - cached.fetched_at < CACHE_SECONDS:
        return cached.lines
    try:
        response = httpx.get(
            OVERVIEW_URL,
            params={"league": league, "type": unique_type},
            timeout=TIMEOUT_SECONDS,
        )
        response.raise_for_status()
        data = response.json()
        # A hardcore league is priced in Exalted Orbs; this page shows Divine Orbs only.
        if data["lines"] and data["core"]["primary"] != "divine":
            raise ValueError(
                f"Prices are in {data['core']['primary']}, not in Divine Orbs"
            )
        lines = [_read_line(line) for line in data["lines"]]
    except httpx.HTTPError, KeyError, TypeError, ValueError:
        logger.warning(
            "Could not load %s for %s from poe.ninja",
            unique_type,
            league,
            exc_info=True,
        )
        if cached is not None:
            return cached.lines
        raise MarketDataUnavailableError(f"No {unique_type} for {league}") from None
    unique_cache[key] = CachedLines(lines, time.monotonic())
    logger.info("Loaded %d %s for %s from poe.ninja", len(lines), unique_type, league)
    return lines


def get_unique_prices(league: str, unique_type: UniqueType) -> list[UniquePrice]:
    """The category's uniques, the highest market value first; empty if poe.ninja has none for the league."""
    return sorted(
        (line.price for line in get_unique_lines(league, unique_type)),
        key=lambda price: price.market_value,
        reverse=True,
    )
