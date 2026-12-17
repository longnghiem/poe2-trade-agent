import base64
import gzip
import json
from typing import Any
from urllib.parse import quote

from app.models import StatGroup, TradeSearch

TRADE_SEARCH_URL = "https://pathofexile2.com/trade/search/poe2"


def build_trade_request(search: TradeSearch) -> dict[str, Any]:
    """Return the search JSON that a trade link carries; the site sorts by price, cheapest first, by itself."""
    query: dict[str, Any] = {
        "status": {"option": search.status_option},
        "stats": [_stat_group(group) for group in search.stat_groups],
        "filters": _item_filters(search),
    }
    if search.search_text:
        # The site's search box sends free text as "term".
        query["term"] = search.search_text
    return query


def _stat_group(group: StatGroup) -> dict[str, Any]:
    """One group: its type, its min and max, and its mods, without empty values."""
    stat_filters: list[dict[str, Any]] = []
    for mod_filter in group.mod_filters:
        value = mod_filter.model_dump(
            include={"min", "max", "weight"}, exclude_none=True
        )
        stat_filters.append({"id": mod_filter.stat_id, "value": value})
    return {
        "type": group.type,
        "value": group.model_dump(include={"min", "max"}, exclude_none=True),
        "filters": stat_filters,
    }


def _item_filters(search: TradeSearch) -> dict[str, Any]:
    """The item filters, category, rarity, Corrupted and price, each in its filter group."""
    filters: dict[str, Any] = {}
    for group_name, group in search.item_filters.items():
        for filter_name, value in group.items():
            _add_filter(
                filters, group_name, filter_name, value.model_dump(exclude_none=True)
            )
    if search.category:
        _add_filter(filters, "type_filters", "category", {"option": search.category})
    if search.rarity:
        _add_filter(filters, "type_filters", "rarity", {"option": search.rarity})
    # "No" is False, so test for None; Any is left out, as the site rejects a null option.
    if search.corrupted is not None:
        option = "true" if search.corrupted else "false"
        _add_filter(filters, "misc_filters", "corrupted", {"option": option})
    if search.max_price is not None:
        price: dict[str, Any] = {"max": search.max_price}
        if search.price_currency:
            price["option"] = search.price_currency
        _add_filter(filters, "trade_filters", "price", price)
    return filters


def _add_filter(
    filters: dict[str, Any], group_name: str, filter_name: str, value: dict[str, Any]
) -> None:
    """Put one filter into its group; a filter without a value is left out."""
    if value:
        filters.setdefault(group_name, {"filters": {}})["filters"][filter_name] = value


def build_trade_url(league: str, search: TradeSearch) -> str:
    """A trade site link in the site's own format: the search JSON, gzip-compressed, then Base64url-encoded."""
    request_json = json.dumps(build_trade_request(search), separators=(",", ":"))
    # mtime=0, as in the site's own links: the same search gives the same link.
    compressed = gzip.compress(request_json.encode(), mtime=0)
    state = base64.urlsafe_b64encode(compressed).decode().rstrip("=")
    return f"{TRADE_SEARCH_URL}/{quote(league, safe='')}/{state}"
