"""Database tables and API data shapes. Every table class is imported here, so that importing
app.models registers all tables on SQLModel.metadata."""

from app.models.confirmed_range import (
    ConfirmedPriceRange,
    ConfirmedPriceRangeIn,
    ConfirmedPriceRangePublic,
)
from app.models.market import (
    CurrencyRatios,
    PriceRangeCandidate,
    UniquePrice,
    UniqueType,
    UtilsLinks,
)
from app.models.mod import Mod, ModPublic
from app.models.note import Note, NoteIn, NotePublic
from app.models.template import (
    FolderRename,
    LibraryTemplatePublic,
    Template,
    TemplateIn,
    TemplatePublic,
)
from app.models.trade import (
    ITEM_FILTERS,
    FilterValue,
    ModFilter,
    ParsedTradeUrl,
    ParseTradeUrlRequest,
    StatGroup,
    StatGroupType,
    StatusOption,
    TradeLinkRequest,
    TradeLinkResponse,
    TradeSearch,
)
from app.models.user import Token, User, UserPublic, UserRegister
from app.models.vote import Vote

__all__ = [
    "User",
    "UserPublic",
    "UserRegister",
    "Token",
    "Mod",
    "ModPublic",
    "Note",
    "NoteIn",
    "NotePublic",
    "CurrencyRatios",
    "UtilsLinks",
    "UniquePrice",
    "UniqueType",
    "PriceRangeCandidate",
    "ConfirmedPriceRange",
    "ConfirmedPriceRangeIn",
    "ConfirmedPriceRangePublic",
    "ITEM_FILTERS",
    "FilterValue",
    "ModFilter",
    "StatGroup",
    "StatGroupType",
    "StatusOption",
    "TradeSearch",
    "TradeLinkRequest",
    "TradeLinkResponse",
    "ParseTradeUrlRequest",
    "ParsedTradeUrl",
    "FolderRename",
    "Template",
    "TemplateIn",
    "TemplatePublic",
    "LibraryTemplatePublic",
    "Vote",
]
