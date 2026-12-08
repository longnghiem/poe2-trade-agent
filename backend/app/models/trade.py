from typing import Literal

from sqlmodel import Field, SQLModel

# The trade site's "Instant Buyout and In Person", "Instant Buyout" and "Any"; its two
# "In Person" options are not offered.
StatusOption = Literal["available", "securable", "any"]
StatGroupType = Literal["and", "count", "weight"]

# The trade site's item filters that a template can hold, by filter group, e.g. the
# required level is "lvl" in "req_filters". The frontend's ITEM_FILTER_GROUPS shows the same.
ITEM_FILTERS = {
    # Item level. The category and rarity are in this group on the trade site too,
    # but a template keeps them in their own fields.
    "type_filters": {"ilvl"},
    # Armour, evasion and energy shield; critical chance, physical, total and elemental
    # DPS; total augment sockets.
    "equipment_filters": {
        "ar",
        "ev",
        "es",
        "crit",
        "pdps",
        "dps",
        "edps",
        "total_augment_sockets",
    },
    "req_filters": {"lvl", "str", "dex", "int"},
    # Waystones: tier, monster effectiveness, drop chance, experience, pack size,
    # item rarity (IIR), revives and gold.
    "map_filters": {
        "map_tier",
        "map_magic_monsters",
        "map_bonus",
        "map_experience",
        "map_packsize",
        "map_iir",
        "map_revives",
        "map_gold",
    },
}


class ModFilter(SQLModel):
    """One mod condition, e.g. explicit.stat_3299347043 (# to maximum Life), at least 200."""

    stat_id: str = Field(max_length=100)
    label: str = Field(max_length=300)
    min: float | None = None
    max: float | None = None
    # How much this mod's value counts; only used in a "weight" group.
    weight: float | None = None


class StatGroup(SQLModel):
    """
    "and": every mod must match.
    "count": the number of mods that match must be between min and max.
    "weight": each mod's value times its weight, added up, must be between min and max.
    """

    type: StatGroupType = "and"
    min: float | None = None
    max: float | None = None
    mod_filters: list[ModFilter] = Field(default_factory=list)


class FilterValue(SQLModel):
    """The value of one item filter, e.g. a required level of at most 30."""

    min: float | None = None
    max: float | None = None


class TradeSearch(SQLModel):
    """Everything needed to build a trade-site search, except the league."""

    # Free text for the trade site's search box, e.g. "Obliterator Bow"; sent as "term".
    search_text: str | None = Field(default=None, max_length=100)
    category: str | None = Field(default=None, max_length=50)
    # The trade site's rarity id, e.g. "unique" or "nonunique".
    rarity: str | None = Field(default=None, max_length=20)
    # The trade site's Corrupted filter: True is Yes, False is No, None is Any.
    corrupted: bool | None = None
    stat_groups: list[StatGroup] = Field(default_factory=list)
    status_option: StatusOption = "securable"
    max_price: float | None = None
    price_currency: str | None = Field(default=None, max_length=30)
    # By filter group and filter, as in ITEM_FILTERS: {"req_filters": {"lvl": {"max": 30}}}.
    item_filters: dict[str, dict[str, FilterValue]] = Field(default_factory=dict)


class TradeLinkRequest(SQLModel):
    """A league and the search to open in it."""

    league: str = Field(min_length=1, max_length=100)
    search: TradeSearch


class TradeLinkResponse(SQLModel):
    """A link that opens the search on the official trade site."""

    url: str


class ParseTradeUrlRequest(SQLModel):
    """A trade-site search link that the user pasted."""

    url: str = Field(min_length=1, max_length=10000)


class ParsedTradeUrl(SQLModel):
    """The league and the search read from a pasted trade-site link."""

    league: str
    search: TradeSearch
    # The parts of the link's search that a template can't store
    skipped: list[str] = Field(default_factory=list)
