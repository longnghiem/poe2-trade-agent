"""A user's own record of a unique's cheap and expensive versions, saved from the Utils page. Private to the user,
kept until they delete it."""

import uuid
from datetime import datetime
from typing import Literal, Self

from pydantic import model_validator
from sqlmodel import Field, SQLModel

from app.models.template import utc_now

# The currencies the Utils page converts between.
PriceCurrency = Literal["divine", "exalted", "chaos"]


class ConfirmedPriceRangeIn(SQLModel):
    """What the client sends to save or replace a confirmed price range."""

    league: str = Field(min_length=1, max_length=100)
    # poe.ninja's item name: the name and the base type, e.g. "Rite of Passage Golden Charm".
    item_name: str = Field(min_length=1, max_length=200)
    # The mod whose roll makes the difference, e.g. "+(20-40) to Strength".
    mod_text: str = Field(min_length=1, max_length=300)
    # The cheapest listing of a low roll, and of a high roll, that the user saw.
    low_price: float = Field(ge=0)
    high_price: float = Field(ge=0)
    currency: PriceCurrency = "divine"
    note: str | None = Field(default=None, max_length=300)

    @model_validator(mode="after")
    def check_low_not_above_high(self) -> Self:
        """Runs after the single fields are checked; a ValueError here becomes a 422 answer."""
        if self.low_price > self.high_price:
            raise ValueError("The low price can't be higher than the high price")
        return self


class ConfirmedPriceRange(SQLModel, table=True):
    """A saved confirmed price range."""

    __tablename__ = "confirmed_price_range"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    owner_id: uuid.UUID = Field(foreign_key="user.id", index=True, ondelete="CASCADE")
    league: str = Field(max_length=100)
    item_name: str = Field(max_length=200)
    mod_text: str = Field(max_length=300)
    low_price: float
    high_price: float
    currency: str = Field(default="divine", max_length=20)
    note: str | None = Field(default=None, max_length=300)
    created_at: datetime = Field(default_factory=utc_now)
    updated_at: datetime = Field(default_factory=utc_now)


class ConfirmedPriceRangePublic(ConfirmedPriceRangeIn):
    """What the API returns for a confirmed price range."""

    id: uuid.UUID
    created_at: datetime
    updated_at: datetime
