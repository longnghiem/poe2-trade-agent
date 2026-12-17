"""Reads market data from poe.ninja: the leagues it tracks and the currency ratios. Results are kept in memory, and
the last good data is served while poe.ninja can't be reached."""

import logging
import time
from dataclasses import dataclass, field
from datetime import UTC, datetime, timedelta

import httpx

from app.models import CurrencyRatios, UtilsLinks

logger = logging.getLogger(__name__)

POE_NINJA_API = "https://poe.ninja/poe2/api"
INDEX_STATE_URL = f"{POE_NINJA_API}/data/index-state"
EXCHANGE_URL = f"{POE_NINJA_API}/economy/exchange/current/overview"
TIMEOUT_SECONDS = 10
INDEX_CACHE_SECONDS = 60 * 60
# poe.ninja's numbers change once an hour, so the refresh button asks again at most once a minute per league.
REFRESH_MIN_AGE = timedelta(seconds=60)

POE_NINJA_ECONOMY_URL = "https://poe.ninja/poe2/economy"
CRAFT_OF_EXILE_URL = "https://beta.craftofexile.com/?game=poe2"


class MarketDataUnavailableError(Exception):
    """An outside market-data service couldn't be read, and there is no earlier data to fall back on."""


@dataclass
class IndexCache:
    """poe.ninja's leagues from the last successful request."""

    # The current challenge league, e.g. "Runes of Aldur"; None between leagues.
    challenge_league: str | None = None
    # The page slug of every league, ended ones too: {"Runes of Aldur": "runesofaldur"}.
    slugs: dict[str, str] = field(default_factory=dict)
    fetched_at: float = 0.0


index_cache = IndexCache()
# The last ratios read for each league. The hourly job and the requests both write to it, one key at a time.
ratio_cache: dict[str, CurrencyRatios] = {}


def _load_index() -> IndexCache:
    """poe.ninja's leagues, asked at most once an hour; the last good list if poe.ninja can't be read."""
    if (
        index_cache.slugs
        and time.monotonic() - index_cache.fetched_at < INDEX_CACHE_SECONDS
    ):
        return index_cache
    try:
        response = httpx.get(INDEX_STATE_URL, timeout=TIMEOUT_SECONDS)
        response.raise_for_status()
        data = response.json()
        # The challenge league is the league poe.ninja tracks now that isn't Standard and isn't hardcore.
        challenge = next(
            (
                league["name"]
                for league in data["economyLeagues"]
                if league["name"] != "Standard" and not league["hardcore"]
            ),
            None,
        )
        slugs = {
            league["name"]: league["url"]
            for league in data["economyLeagues"] + data["oldEconomyLeagues"]
        }
    except httpx.HTTPError, KeyError, TypeError, ValueError:
        logger.warning(
            "Could not refresh the league list from poe.ninja", exc_info=True
        )
        return index_cache
    index_cache.challenge_league = challenge
    index_cache.slugs = slugs
    index_cache.fetched_at = time.monotonic()
    logger.info(
        "Loaded %d leagues from poe.ninja; challenge league: %s", len(slugs), challenge
    )
    return index_cache


def get_challenge_league() -> str | None:
    """The challenge league poe.ninja tracks now; None between leagues or if poe.ninja has never been reachable."""
    return _load_index().challenge_league


def fetch_ratios(league: str) -> CurrencyRatios:
    """Ask poe.ninja for the league's ratios and keep them in the cache.

    Raises MarketDataUnavailableError if poe.ninja can't be reached or its answer can't be read.
    """
    try:
        response = httpx.get(
            EXCHANGE_URL,
            params={"league": league, "type": "Currency"},
            timeout=TIMEOUT_SECONDS,
        )
        response.raise_for_status()
        core = response.json()["core"]
        # For a league it doesn't track, poe.ninja answers 200 with prices in chaos and no rates.
        if core["primary"] != "divine":
            raise ValueError(f"Prices are in {core['primary']}, not in Divine Orbs")
        exalted = float(core["rates"]["exalted"])  # Exalted Orbs for 1 Divine Orb
        chaos = float(core["rates"]["chaos"])  # Chaos Orbs for 1 Divine Orb
        ratios = CurrencyRatios(
            league=league,
            divine_to_exalted=exalted,
            exalted_to_divine=1 / exalted,
            divine_to_chaos=chaos,
            chaos_to_divine=1 / chaos,
            exalted_to_chaos=chaos / exalted,
            chaos_to_exalted=exalted / chaos,
            fetched_at=datetime.now(UTC),
        )
    except httpx.HTTPError, KeyError, TypeError, ValueError, ZeroDivisionError:
        logger.warning(
            "Could not load currency ratios for %s from poe.ninja",
            league,
            exc_info=True,
        )
        raise MarketDataUnavailableError(f"No currency ratios for {league}") from None
    ratio_cache[league] = ratios
    logger.info("Loaded currency ratios for %s from poe.ninja", league)
    return ratios


def get_ratios(league: str) -> CurrencyRatios:
    """The cached ratios, which the hourly job keeps fresh; poe.ninja is asked only if there are none yet."""
    cached = ratio_cache.get(league)
    return cached if cached is not None else fetch_ratios(league)


def refresh_ratios(league: str) -> CurrencyRatios:
    """Ask poe.ninja again, unless the cached ratios are less than a minute old.

    If poe.ninja can't be read, the cached ratios are returned with their old time; with nothing cached, raises
    MarketDataUnavailableError.
    """
    cached = ratio_cache.get(league)
    if cached is not None and datetime.now(UTC) - cached.fetched_at < REFRESH_MIN_AGE:
        return cached
    try:
        return fetch_ratios(league)
    except MarketDataUnavailableError:
        if cached is None:
            raise
        # fetch_ratios has logged why.
        return cached


def get_utils_links(league: str) -> UtilsLinks:
    """poe.ninja's unique weapons page for the league, or its economy page if poe.ninja doesn't know the league;
    and Craft of Exile, which has no league in its link."""
    slug = _load_index().slugs.get(league)
    poe_ninja_url = (
        f"{POE_NINJA_ECONOMY_URL}/{slug}/unique-weapons"
        if slug
        else POE_NINJA_ECONOMY_URL
    )
    return UtilsLinks(
        poe_ninja_url=poe_ninja_url, craft_of_exile_url=CRAFT_OF_EXILE_URL
    )
