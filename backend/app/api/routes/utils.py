"""The Utils page's market data: currency ratios, unique prices, price-range candidates and links to other trade
sites."""

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.api.deps import SessionDep, get_current_user
from app.models import (
    CurrencyRatios,
    PriceRangeCandidate,
    UniquePrice,
    UniqueType,
    UtilsLinks,
)
from app.services.poe_ninja import (
    MarketDataUnavailableError,
    get_ratios,
    get_utils_links,
    refresh_ratios,
)
from app.services.price_ranges import find_candidates
from app.services.unique_prices import get_unique_prices

# Every route of the Utils page needs a login.
router = APIRouter(
    prefix="/utils", tags=["utils"], dependencies=[Depends(get_current_user)]
)

# The league picked in the sidebar, e.g. "Standard".
LeagueQuery = Annotated[str, Query(min_length=1, max_length=100)]

RATIOS_UNAVAILABLE = (
    "Currency prices aren't available right now. Try again in a few minutes."
)
UNIQUES_UNAVAILABLE = (
    "Unique prices aren't available right now. Try again in a few minutes."
)


@router.get("/ratios")
def read_ratios(league: LeagueQuery) -> CurrencyRatios:
    """The league's Divine, Exalted and Chaos ratios, from the cache when there are any."""
    try:
        return get_ratios(league)
    except MarketDataUnavailableError:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=RATIOS_UNAVAILABLE
        ) from None


@router.post("/ratios/refresh")
def refresh_ratios_now(league: LeagueQuery) -> CurrencyRatios:
    """Read the ratios from poe.ninja again (at most once a minute per league)."""
    try:
        return refresh_ratios(league)
    except MarketDataUnavailableError:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=RATIOS_UNAVAILABLE
        ) from None


@router.get("/links")
def read_links(league: LeagueQuery) -> UtilsLinks:
    """Links to poe.ninja's unique weapons for the league, and to Craft of Exile."""
    return get_utils_links(league)


@router.get("/uniques")
def read_unique_prices(
    league: LeagueQuery,
    # The URL says "type"; the Python name avoids hiding the built-in type().
    unique_type: Annotated[UniqueType, Query(alias="type")],
) -> list[UniquePrice]:
    """Every unique of one category, the highest market value (price × listings) first."""
    try:
        return get_unique_prices(league, unique_type)
    except MarketDataUnavailableError:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=UNIQUES_UNAVAILABLE
        ) from None


@router.get("/candidates")
def read_candidates(
    league: LeagueQuery, session: SessionDep
) -> list[PriceRangeCandidate]:
    """Uniques whose price may depend strongly on one mod's roll, with trade links to their low and high rolls."""
    try:
        return find_candidates(session, league)
    except MarketDataUnavailableError:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=UNIQUES_UNAVAILABLE
        ) from None
