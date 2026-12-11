"""Shapes of the market data that the Utils page shows. Nothing here is stored in the database."""

from datetime import datetime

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
