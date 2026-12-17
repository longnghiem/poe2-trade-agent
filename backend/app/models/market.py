"""Shapes of the market data that the Utils page shows. Nothing here is stored in the database."""

from datetime import datetime
from typing import Literal

from sqlmodel import SQLModel


class CurrencyRatios(SQLModel):
    """How Divine, Exalted and Chaos Orbs trade against each other in one league, each pair both ways."""

    league: str
    divine_to_exalted: float
    exalted_to_divine: float
    divine_to_chaos: float
    chaos_to_divine: float
    exalted_to_chaos: float
    chaos_to_exalted: float
    # When the app read the numbers from poe.ninja, in UTC.
    fetched_at: datetime


class UtilsLinks(SQLModel):
    """Links to other trade sites, for one league."""

    poe_ninja_url: str
    craft_of_exile_url: str


# poe.ninja's unique item categories.
UniqueType = Literal[
    "UniqueWeapons",
    "UniqueArmours",
    "UniqueAccessories",
    "UniqueFlasks",
    "UniqueJewels",
    "UniqueCharms",
    "UniqueTablets",
]


class UniquePrice(SQLModel):
    """One unique item on one base type, priced by poe.ninja from trade listings."""

    # poe.ninja's id: the name and the base type, e.g. "Redbeak Shortsword".
    item_name: str
    name: str
    base_type: str
    icon: str | None = None
    price_divine: float
    # Listings seen on the trade site, not sales.
    listing_count: int
    # price_divine × listing_count: how much of this item is on the market, in Divine Orbs.
    market_value: float
    # The price change over the last 7 days, in %; None when poe.ninja has no trend yet.
    change_7d: float | None = None


class PriceRangeCandidate(SQLModel):
    """A unique whose price may depend strongly on one mod's roll, with trade links to its low and high rolls."""

    # poe.ninja's id: the name and the base type, e.g. "Rite of Passage Ornate Flask"; the links search for it.
    item_name: str
    name: str
    unique_type: UniqueType
    # The mod whose roll matters, as the game shows it, e.g. "+(10-20) to Strength".
    mod_text: str
    roll_low: float
    roll_high: float
    # roll_high / roll_low: how many times bigger the best roll is than the worst.
    score: float
    # poe.ninja's one price for every roll of the item, in Divine Orbs.
    price_divine: float
    listing_count: int
    # Trade links for a roll of at most worst_max and at least best_min. None when the mod has two ranges or
    # no trade stat.
    worst_url: str | None = None
    best_url: str | None = None
    worst_max: float | None = None
    best_min: float | None = None
