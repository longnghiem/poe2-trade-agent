import pytest

from app.models import FilterValue, ModFilter, StatGroup, TradeSearch
from app.services.trade_link import build_trade_url
from app.services.trade_url_parser import (
    query_to_search,
    read_trade_url,
    skipped_parts,
)

# Copied from the trade site at its old address: life at least 200, and 2 of 3 resistances at least 30.
SITE_LINK = (
    "https://www.pathofexile.com/trade2/search/poe2/Runes%20of%20Aldur/"
    "H4sIAAAAAAAAA6WR22oDIRCG3-W_lrBRE1lfpYRgV9MK7gEdQ5bFdy8m5FCS0kLnao7fDP8sSGQoJ-gF"
    "40R-HKBhhhmFnSsJ-m0BzZM75y0YDj6Qi5eCt9Bwpyn4ztOqDuwFb1shVSMFGI4mZFfZvR-gedMUBuuT"
    "eQ_OQh9MSK7sClt-g0rOm4arlssnqHjFZK9PE4pvuORS_Yey3qq1UFvxV8qOXfXrxjzQsyqlttwEuKi9"
    "f4gf3M6Q-xjj_P1dsR9zXHWfLhFKKQwUjf0JMUXf3ZcPOQSG3pygN-yGrNlS7QvQcyvkHwIAAA"
)

# Copied from the site after it moved to pathofexile2.com: a ring search, weighted mods at least 250.
NEW_SITE_LINK = (
    "https://pathofexile2.com/trade/search/poe2/Conquerors%20of%20Wraeclast/"
    "H4sIAAAAAAAAA53U62qDMBQA4Hc5v0XOJVdfZYziXNYF7AVNt5Xiuw_bsmlR0PorJnycnOTkXKBNZTq1"
    "UFzgcEzxsIcC2lCdmvKtDtBl1_UWipcLpPMxQAHfIW4_E2TwEesUmttafIcC4u5YxyqmvDcb8WSV86QY"
    "Mvgq61Pog9x1wV2X3Vn4GTLSVkjQGrWKKTQWDStex8hqpZTW2qxigsLao3FuiqnZTTIjsvXTm6TZaGJZ"
    "96nZVYyMJbFGVjL2SN4Zq3GKyT8bX_fi3B6qZGluY_Zkbotrchxt8ZE8niSLcoa1XxltIXvIjb0XZVHJ"
    "FMN8_gqehs-9AmFDDknU5JvDXM9DpxV5pJWOxHpF5GQyIM1D40iEcbrIuOteB9O7uIeCNV5n_1rjrWtu"
    "Bv-DYVWmsD0051HzLasqtO2hOedN3G-h679fpk7xeaYFAAA"
)


def resistance(stat_id: str) -> ModFilter:
    return ModFilter(stat_id=stat_id, label=stat_id, min=30)


def test_read_trade_url_site_link() -> None:
    league, query = read_trade_url(SITE_LINK)

    assert league == "Runes of Aldur"
    assert query_to_search(query) == TradeSearch(
        category="armour.chest",
        stat_groups=[
            StatGroup(
                mod_filters=[
                    ModFilter(
                        stat_id="explicit.stat_3299347043",
                        label="explicit.stat_3299347043",
                        min=200,
                    )
                ]
            ),
            StatGroup(
                type="count",
                min=2,
                mod_filters=[
                    resistance("explicit.stat_4220027924"),
                    resistance("explicit.stat_3372524247"),
                    resistance("explicit.stat_1671376347"),
                ],
            ),
        ],
        status_option="any",
        max_price=5,
    )
    assert skipped_parts(query) == []


def test_read_trade_url_new_site_link() -> None:
    league, query = read_trade_url(NEW_SITE_LINK)

    assert league == "Conquerors of Wraeclast"
    search = query_to_search(query)
    assert search.category == "accessory.ring"
    [group] = search.stat_groups
    assert (group.type, group.min, len(group.mod_filters)) == ("weight", 250, 23)
    assert group.mod_filters[0] == ModFilter(
        stat_id="implicit.stat_3917489142", label="implicit.stat_3917489142", weight=2
    )
    assert skipped_parts(query) == []


def test_read_trade_url_reads_our_own_link() -> None:
    search = TradeSearch(
        search_text="Vaal Cuirass",
        category="armour.chest",
        rarity="nonunique",
        corrupted=False,
        stat_groups=[
            StatGroup(type="count", min=1, max=2, mod_filters=[resistance("a|1")]),
            StatGroup(
                type="weight",
                min=100,
                mod_filters=[ModFilter(stat_id="b", label="b", weight=1.5)],
            ),
        ],
        status_option="available",
        max_price=50,
        price_currency="exalted",
        item_filters={
            "type_filters": {"ilvl": FilterValue(min=80)},
            "equipment_filters": {
                "es": FilterValue(min=50),
                "total_augment_sockets": FilterValue(min=2),
            },
            "req_filters": {"lvl": FilterValue(max=30), "str": FilterValue(max=0)},
            "map_filters": {
                "map_tier": FilterValue(min=15),
                "map_iir": FilterValue(min=30),
            },
        },
    )

    league, query = read_trade_url(build_trade_url("HC Runes of Aldur", search))

    assert league == "HC Runes of Aldur"
    assert query_to_search(query) == search
    assert skipped_parts(query) == []


def test_query_to_search_skips_what_a_template_cannot_store() -> None:
    query = {
        "status": {"option": "online"},
        "stats": [
            {"type": "and", "filters": [{"id": "a"}, {"id": "b", "disabled": True}]},
            {"type": "not", "filters": [{"id": "c"}]},
            {"type": "count", "disabled": True, "filters": [{"id": "d"}]},
        ],
    }

    assert query_to_search(query) == TradeSearch(
        stat_groups=[StatGroup(mod_filters=[ModFilter(stat_id="a", label="a")])]
    )


@pytest.mark.parametrize("disabled", [False, True])
def test_query_to_search_reads_item_filters(disabled: bool) -> None:
    query = {
        "filters": {
            "equipment_filters": {
                "filters": {
                    "ar": {"min": 100},
                    "pdps": {"min": 300},
                    "block": {"min": 20},
                }
            },
            "req_filters": {
                "disabled": disabled,
                "filters": {"lvl": {"max": 30}, "dex": {"min": 10, "max": 50}},
            },
        }
    }

    requirements = {"lvl": FilterValue(max=30), "dex": FilterValue(min=10, max=50)}
    assert query_to_search(query).item_filters == {
        "equipment_filters": {"ar": FilterValue(min=100), "pdps": FilterValue(min=300)}
    } | ({} if disabled else {"req_filters": requirements})
    # Block isn't in ITEM_FILTERS.
    assert skipped_parts(query) == ["block"]


def test_query_to_search_reads_search_text_and_rarity() -> None:
    query = {
        "term": "Obliterator bow",
        "filters": {
            "type_filters": {
                "filters": {
                    "category": {"option": "weapon.bow"},
                    "rarity": {"option": "normal"},
                    "ilvl": {"min": 82},
                }
            },
            "equipment_filters": {"filters": {"total_augment_sockets": {"min": 4}}},
        },
    }

    assert query_to_search(query) == TradeSearch(
        search_text="Obliterator bow",
        category="weapon.bow",
        rarity="normal",
        item_filters={
            "type_filters": {"ilvl": FilterValue(min=82)},
            "equipment_filters": {"total_augment_sockets": FilterValue(min=4)},
        },
    )
    assert skipped_parts(query) == []


@pytest.mark.parametrize(
    ("query", "search_text"),
    [
        ({"name": "Headhunter", "type": "Heavy Belt"}, "Headhunter Heavy Belt"),
        ({"type": "Delirium Tablet"}, "Delirium Tablet"),
    ],
)
def test_query_to_search_reads_the_picked_item_as_search_text(
    query: dict[str, str], search_text: str
) -> None:
    assert query_to_search(query).search_text == search_text
    assert skipped_parts(query) == []


@pytest.mark.parametrize(
    ("option", "corrupted"),
    [("true", True), ("false", False), (True, True), (False, False)],
)
def test_query_to_search_reads_corrupted(option: str | bool, corrupted: bool) -> None:
    query = {
        "filters": {"misc_filters": {"filters": {"corrupted": {"option": option}}}}
    }

    assert query_to_search(query).corrupted is corrupted
    assert skipped_parts(query) == []


def test_query_to_search_disabled_misc_filters_mean_any_corrupted() -> None:
    query = {
        "filters": {
            "misc_filters": {
                "disabled": True,
                "filters": {"corrupted": {"option": "true"}},
            }
        }
    }

    assert query_to_search(query).corrupted is None
    assert skipped_parts(query) == []


def test_skipped_parts_names_what_a_template_cannot_store() -> None:
    query = {
        "status": {"option": "online"},
        # A link with free text keeps it; the picked item is left out.
        "term": "Mageblood",
        "type": "Leather Belt",
        "stats": [
            {"type": "and", "filters": [{"id": "a", "disabled": True}]},
            {"type": "not", "filters": [{"id": "b"}]},
            {"type": "not", "filters": [{"id": "c"}]},
            {"type": "if", "disabled": True, "filters": [{"id": "d"}]},
        ],
        "filters": {
            "type_filters": {
                "filters": {
                    "category": {"option": "accessory.belt"},
                    "rarity": {"option": "unique"},
                }
            },
            "misc_filters": {"disabled": True, "filters": {"gem_level": {"min": 20}}},
            "trade_filters": {"filters": {"price": {"min": 1, "max": 5}}},
        },
    }

    assert skipped_parts(query) == [
        "the item name or type",
        'a "not" stat group',
        "the minimum price",
        'the seller status "online"',
    ]


@pytest.mark.parametrize(
    ("url", "message"),
    [
        ("https://www.pathofexile.com/trade/search/Standard", "not a Path of Exile 2"),
        (
            "https://www.pathofexile.com/trade2/search/poe2/Standard/Ab3dE",
            "saved on the trade site",
        ),
        (
            "https://pathofexile2.com/trade/search/poe2/Standard/Ab3dE",
            "saved on the trade site",
        ),
        (SITE_LINK[:-20], "Could not read"),
        (
            "https://www.pathofexile.com/trade2/search/poe2/Standard?q={",
            "Could not read",
        ),
    ],
)
def test_read_trade_url_bad_link_is_rejected(url: str, message: str) -> None:
    with pytest.raises(ValueError, match=message):
        read_trade_url(url)


def test_read_trade_url_broken_link_is_logged(caplog: pytest.LogCaptureFixture) -> None:
    with pytest.raises(ValueError):
        read_trade_url(SITE_LINK[:-20])

    assert "Could not decode a trade link" in caplog.text
