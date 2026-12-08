import uuid
from datetime import UTC, datetime
from typing import Any

from sqlalchemy.dialects.postgresql import JSONB
from sqlmodel import Field, SQLModel

from app.models.trade import TradeSearch


def utc_now() -> datetime:
    return datetime.now(UTC)


class Template(SQLModel, table=True):
    """A user's saved trade search."""

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    owner_id: uuid.UUID = Field(foreign_key="user.id", index=True)
    name: str = Field(max_length=100)
    folder: str | None = Field(default=None, max_length=50)
    tags: list[str] = Field(default_factory=list, sa_type=JSONB)
    search_text: str | None = Field(default=None, max_length=100)
    category: str | None = Field(default=None, max_length=50)
    rarity: str | None = Field(default=None, max_length=20)
    corrupted: bool | None = None
    stat_groups: list[dict[str, Any]] = Field(default_factory=list, sa_type=JSONB)
    status_option: str = Field(default="securable", max_length=20)
    max_price: float | None = None
    price_currency: str | None = Field(default=None, max_length=30)
    item_filters: dict[str, Any] = Field(default_factory=dict, sa_type=JSONB)
    is_public: bool = False
    is_favorite: bool = False
    created_at: datetime = Field(default_factory=utc_now)
    updated_at: datetime = Field(default_factory=utc_now)


class TemplateIn(TradeSearch):
    """What the client sends to create or replace a template."""

    name: str = Field(min_length=1, max_length=100)
    folder: str | None = Field(default=None, max_length=50)
    tags: list[str] = Field(default_factory=list)
    is_public: bool = False
    # Also listed in the owner's Favorites folder on My templates.
    is_favorite: bool = False


class FolderRename(SQLModel):
    """A folder to rename: all the user's templates in old_name move to new_name."""

    old_name: str = Field(min_length=1, max_length=50)
    new_name: str = Field(min_length=1, max_length=50)


class TemplatePublic(TemplateIn):
    """What the API returns for a template."""

    id: uuid.UUID
    owner_id: uuid.UUID
    created_at: datetime
    updated_at: datetime


class LibraryTemplatePublic(TemplatePublic):
    """A public template as the library shows it, with its owner's name."""

    owner_username: str
    vote_count: int
    voted_by_me: bool
