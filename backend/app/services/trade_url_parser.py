"""Reads a pasted Path of Exile 2 trade search link back into a league and a search."""

import base64
import binascii
import gzip
import json
import logging
import zlib
from typing import Any, get_args
from urllib.parse import parse_qs, unquote, urlsplit

from sqlmodel import Session, col, select

from app.models import (
    ITEM_FILTERS,
    FilterValue,
    Mod,
    ModFilter,
    ParsedTradeUrl,
    StatGroup,
    StatGroupType,
    StatusOption,
    TradeSearch,
)

logger = logging.getLogger(__name__)

# The path of a PoE2 search: pathofexile2.com/trade/search/poe2/... now, and
# www.pathofexile.com/trade2/search/poe2/... in older links.
SEARCH_PATHS = (["trade", "search", "poe2"], ["trade2", "search", "poe2"])

# The trade site's item filters that a template stores, as (filter group, filter).
STORED_FILTERS = {
    ("type_filters", "category"),
    ("type_filters", "rarity"),
    ("misc_filters", "corrupted"),
    ("trade_filters", "price"),
} | {
    (group_name, filter_name)
    for group_name, filter_names in ITEM_FILTERS.items()
    for filter_name in filter_names
}


def parse_trade_url(url: str, session: Session) -> ParsedTradeUrl:
    """Read a trade search link, with mod texts as labels, or raise ValueError."""
    league, query = read_trade_url(url)
    search = query_to_search(query)
    _add_mod_labels(search, session)
    return ParsedTradeUrl(league=league, search=search, skipped=skipped_parts(query))


def read_trade_url(url: str) -> tuple[str, dict[str, Any]]:
    """Return the league and the search query in a trade search link."""
    parts = urlsplit(url.strip())
    segments = [unquote(segment) for segment in parts.path.split("/") if segment]
    if len(segments) < 4 or segments[:3] not in SEARCH_PATHS:
        raise ValueError("This is not a Path of Exile 2 trade search link")
    league = segments[3]
    q_values = parse_qs(parts.query).get("q")
    has_state = len(segments) >= 5 and segments[4].startswith("H4sI")
    if not q_values and not has_state:
        raise ValueError(
            "This link only points to a search saved on the trade site. "
            "Open it there, then copy the full link from the address bar"
        )
    try:
        data = json.loads(q_values[0]) if q_values else _decode_state(segments[4])
    except (binascii.Error, EOFError, zlib.error, json.JSONDecodeError) as error:
        logger.info("Could not decode a trade link", exc_info=True)
        raise ValueError("Could not read this trade link") from error
    query: dict[str, Any] = data.get("query", data)
    return league, query


def _decode_state(state: str) -> dict[str, Any]:
    """Decode an "H4sI..." path segment: JSON, gzip-compressed, then Base64url-encoded."""
    padded = state + "=" * (-len(state) % 4)
    data: dict[str, Any] = json.loads(gzip.decompress(base64.urlsafe_b64decode(padded)))
    return data


def query_to_search(query: dict[str, Any]) -> TradeSearch:
    """Pick out what a template stores. Each mod's label is its stat id for now."""
    filters: dict[str, Any] = query.get("filters") or {}
    type_filters = (filters.get("type_filters") or {}).get("filters") or {}
    trade_filters = (filters.get("trade_filters") or {}).get("filters") or {}
    category: dict[str, Any] = type_filters.get("category") or {}
    rarity: dict[str, Any] = type_filters.get("rarity") or {}
    price: dict[str, Any] = trade_filters.get("price") or {}
    misc_group: dict[str, Any] = filters.get("misc_filters") or {}
    status: dict[str, Any] = query.get("status") or {}
    option: Any = status.get("option")
    return TradeSearch(
        # The text typed in the site's search box, e.g. "Obliterator bow", or else the item picked from its list.
        search_text=query.get("term") or _picked_item(query),
        category=category.get("option"),
        rarity=rarity.get("option"),
        corrupted=_corrupted(misc_group),
        stat_groups=[
            _stat_group(group)
            for group in query.get("stats") or []
            if group.get("type") in get_args(StatGroupType)
            and not group.get("disabled")
        ],
        status_option=option if option in get_args(StatusOption) else "securable",
        max_price=price.get("max"),
        price_currency=price.get("option"),
        item_filters=_item_filters(filters),
    )


def skipped_parts(query: dict[str, Any]) -> list[str]:
    """Name each part of the query that query_to_search leaves out, in plain words.

    Disabled stat groups, mods and filter groups aren't named: the trade site ignores them too.
    """
    skipped: list[str] = []
    # An item picked from the site's list is stored as search text, unless the link has free text ("term") too.
    picked = query.get("name") or query.get("type")
    if picked and (query.get("term") or _picked_item(query) is None):
        skipped.append("the item name or type")
    for group in query.get("stats") or []:
        group_type = group.get("type")
        if group_type not in get_args(StatGroupType) and not group.get("disabled"):
            skipped.append(f'a "{group_type}" stat group')
    filters: dict[str, Any] = query.get("filters") or {}
    for group_name, filter_group in filters.items():
        if filter_group.get("disabled"):
            continue
        for filter_name in filter_group.get("filters") or {}:
            if (group_name, filter_name) not in STORED_FILTERS:
                skipped.append(filter_name)
    trade_filters = (filters.get("trade_filters") or {}).get("filters") or {}
    if (trade_filters.get("price") or {}).get("min") is not None:
        skipped.append("the minimum price")
    option = (query.get("status") or {}).get("option")
    if option is not None and option not in get_args(StatusOption):
        skipped.append(f'the seller status "{option}"')
    # Two "not" groups are named once.
    return list(dict.fromkeys(skipped))


def _picked_item(query: dict[str, Any]) -> str | None:
    """The item picked from the site's list as one text, e.g. "Headhunter Heavy Belt" or "Delirium Tablet".

    The site searches the same items when this text is typed in its search box.
    """
    parts = [query.get("name"), query.get("type")]
    text = " ".join(part for part in parts if isinstance(part, str) and part)
    return text or None


def _item_filters(filters: dict[str, Any]) -> dict[str, dict[str, FilterValue]]:
    """The filters in ITEM_FILTERS that are set, by filter group; disabled groups are left out."""
    item_filters: dict[str, dict[str, FilterValue]] = {}
    for group_name, filter_names in ITEM_FILTERS.items():
        filter_group = filters.get(group_name) or {}
        if filter_group.get("disabled"):
            continue
        values = {
            filter_name: FilterValue(min=value.get("min"), max=value.get("max"))
            for filter_name, value in (filter_group.get("filters") or {}).items()
            if filter_name in filter_names
        }
        if values:
            item_filters[group_name] = values
    return item_filters


def _corrupted(misc_group: dict[str, Any]) -> bool | None:
    """The Corrupted filter: True for Yes, False for No, None for Any or a disabled group.

    The site sends "true" or "false"; it takes JSON true and false too.
    """
    if misc_group.get("disabled"):
        return None
    corrupted: dict[str, Any] = (misc_group.get("filters") or {}).get("corrupted") or {}
    return {"true": True, "false": False}.get(str(corrupted.get("option")).lower())


def _stat_group(group: dict[str, Any]) -> StatGroup:
    value = group.get("value") or {}
    return StatGroup(
        type=group["type"],
        min=value.get("min"),
        max=value.get("max"),
        mod_filters=[
            _mod_filter(stat_filter)
            for stat_filter in group.get("filters") or []
            if not stat_filter.get("disabled")
        ],
    )


def _mod_filter(stat_filter: dict[str, Any]) -> ModFilter:
    value = stat_filter.get("value") or {}
    return ModFilter(
        stat_id=stat_filter["id"],
        label=stat_filter["id"],
        min=value.get("min"),
        max=value.get("max"),
        weight=value.get("weight"),
    )


def _add_mod_labels(search: TradeSearch, session: Session) -> None:
    """Use the mod's text as the label for each mod that's in the mod table."""
    mod_filters = [
        mod_filter for group in search.stat_groups for mod_filter in group.mod_filters
    ]
    stat_ids = [mod_filter.stat_id for mod_filter in mod_filters]
    mods = session.exec(select(Mod).where(col(Mod.id).in_(stat_ids))).all()
    texts = {mod.id: mod.text for mod in mods}
    for mod_filter in mod_filters:
        mod_filter.label = texts.get(mod_filter.stat_id, mod_filter.label)
