import json
import time
from urllib.parse import unquote

import pytest
from sqlmodel import Session

from app.models import Mod, UniquePrice, UniqueType
from app.services import price_ranges
from app.services.poe_ninja import MarketDataUnavailableError
from app.services.price_ranges import (
    CACHE_SECONDS,
    UNIQUE_TYPES,
    CachedCandidates,
    RollRange,
    cut_offs,
    find_candidates,
    find_stat_id,
    is_candidate,
    load_explicit_stats,
    roll_ranges,
    trade_text,
)
from app.services.unique_prices import UniqueLine

LEAGUE = "Runes of Aldur"
STRENGTH_STAT = "explicit.stat_4080418644"


def unique_line(
    item_name: str, mods: list[str], price: float = 1.0, listings: int = 10
) -> UniqueLine:
    """A poe.ninja line with only what the candidate check reads."""
    name, _, base_type = item_name.partition(" ")
    return UniqueLine(
        price=UniquePrice(
            item_name=item_name,
            name=name,
            base_type=base_type,
            price_divine=price,
            listing_count=listings,
            market_value=price * listings,
        ),
        explicit_mods=tuple(mods),
    )


@pytest.fixture(autouse=True)
def empty_cache(monkeypatch: pytest.MonkeyPatch) -> None:
    """Start every test with no list computed."""
    monkeypatch.setattr(price_ranges, "candidate_cache", {})


def fake_unique_lines(
    monkeypatch: pytest.MonkeyPatch, lines: dict[UniqueType, list[UniqueLine]]
) -> list[UniqueType]:
    """Make get_unique_lines give `lines` (nothing for the other categories) instead of calling poe.ninja. Returns
    the categories asked for."""
    asked: list[UniqueType] = []

    def get_unique_lines(league: str, unique_type: UniqueType) -> list[UniqueLine]:
        assert league == LEAGUE
        asked.append(unique_type)
        return lines.get(unique_type, [])

    monkeypatch.setattr(price_ranges, "get_unique_lines", get_unique_lines)
    return asked


def poe_ninja_down(league: str, unique_type: UniqueType) -> list[UniqueLine]:
    raise MarketDataUnavailableError(f"No {unique_type} for {league}")


def add_strength_stat(db: Session) -> None:
    db.add(Mod(id=STRENGTH_STAT, text="+# to Strength", source="explicit"))
    db.commit()


def search_of(url: str) -> dict[str, object]:
    """The search JSON in a trade link's ?q=."""
    query: dict[str, object] = json.loads(unquote(url.split("?q=")[1]))["query"]
    return query


@pytest.mark.parametrize(
    ("mod_text", "ranges"),
    [
        ("+(20-40) to Strength", [RollRange(20, 40, 0)]),
        ("Gains (0.15-0.2) Charges per Second", [RollRange(0.15, 0.2, 2)]),
        (
            "Adds (4-6) to (7-10) Physical Damage",
            [RollRange(4, 6, 0), RollRange(7, 10, 0)],
        ),
        ("(0-10)% more Damage", []),
        ("+(-2-10) to Maximum Rage", []),
        ("10% increased Attack Speed", []),
    ],
)
def test_roll_ranges_reads_ranges(mod_text: str, ranges: list[RollRange]) -> None:
    assert roll_ranges(mod_text) == ranges


@pytest.mark.parametrize(
    ("score", "price", "expected"),
    [
        (2.0, 0.5, True),
        (2.0, 0.4, False),
        (1.9, 100, True),
        (1.2, 100, False),
        (1.25, 10, True),
        (1.25, 9.9, False),
    ],
)
def test_is_candidate_rule(score: float, price: float, expected: bool) -> None:
    assert is_candidate(score, price) is expected


@pytest.mark.parametrize(
    ("roll", "expected"),
    [
        (RollRange(10, 20, 0), (12, 18)),
        (RollRange(20, 40, 0), (24, 36)),
        (RollRange(5, 30, 0), (10, 25)),
        (RollRange(10, 17, 0), (12, 15)),
        (RollRange(0.15, 0.2, 2), (0.16, 0.19)),
        (RollRange(5.01, 7.46, 2), (5.5, 6.97)),
        # 0.2 + 20 % of 2 is 6.000000000000001 tenths in floats: still 0.6, not 0.7.
        (RollRange(0.2, 2.2, 1), (0.6, 1.8)),
        # Too few steps for a bottom and a top fifth: the ends.
        (RollRange(2, 3, 0), (2, 3)),
        (RollRange(2, 4, 0), (2, 4)),
    ],
)
def test_cut_offs_bottom_and_top_fifth(
    roll: RollRange, expected: tuple[float, float]
) -> None:
    assert cut_offs(roll) == expected


@pytest.mark.parametrize(
    ("mod_text", "expected"),
    [
        ("+(20-40) to Strength", "# to Strength"),
        (
            "Possessed by Spirit Of The Serpent for (10-20) seconds on use",
            "Possessed by Spirit Of The Serpent for # seconds on use",
        ),
        (
            "Small Passive Skills in Radius also grant +(2-4)% to Fire Resistance",
            "Small Passive Skills in Radius also grant #% to Fire Resistance",
        ),
        # Fixed numbers stay: the trade site writes them too.
        (
            "(1-3)% reduced maximum Life per 5% Cold Resistance you have",
            "#% reduced maximum Life per 5% Cold Resistance you have",
        ),
    ],
)
def test_trade_text_replaces_ranges(mod_text: str, expected: str) -> None:
    assert trade_text(mod_text) == expected


STATS = {
    "# to Strength": "explicit.stat_strength",
    "#% increased Attack Speed": "explicit.stat_attack_speed",
    "#% increased Attack Speed (Local)": "explicit.stat_attack_speed_local",
    "# to maximum Energy Shield": "explicit.stat_energy_shield",
    "# to maximum Energy Shield (Local)": "explicit.stat_energy_shield_local",
}


@pytest.mark.parametrize(
    ("unique_type", "mod_text", "expected"),
    [
        ("UniqueAccessories", "+(10-20) to Strength", "explicit.stat_strength"),
        # No "(Local)" version: the plain one, on weapons too.
        ("UniqueWeapons", "+(10-20) to Strength", "explicit.stat_strength"),
        (
            "UniqueWeapons",
            "(5-10)% increased Attack Speed",
            "explicit.stat_attack_speed_local",
        ),
        # Attack speed on gloves is global.
        (
            "UniqueArmours",
            "(5-10)% increased Attack Speed",
            "explicit.stat_attack_speed",
        ),
        (
            "UniqueArmours",
            "+(80-120) to maximum Energy Shield",
            "explicit.stat_energy_shield_local",
        ),
        # On an amulet, energy shield is global.
        (
            "UniqueAccessories",
            "+(80-120) to maximum Energy Shield",
            "explicit.stat_energy_shield",
        ),
        ("UniqueArmours", "+(1-3) Charm Slots", None),
    ],
)
def test_find_stat_id_picks_stat(
    unique_type: UniqueType, mod_text: str, expected: str | None
) -> None:
    assert find_stat_id(STATS, unique_type, mod_text) == expected


def test_load_explicit_stats_only_explicit_without_plus(db: Session) -> None:
    add_strength_stat(db)
    db.add(Mod(id="implicit.stat_1", text="# to Dexterity", source="implicit"))
    db.commit()

    assert load_explicit_stats(db) == {"# to Strength": STRENGTH_STAT}


def test_find_candidates_picks_widest_mod(
    db: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    fake_unique_lines(
        monkeypatch,
        {
            "UniqueAccessories": [
                unique_line(
                    "Headhunter Heavy Belt",
                    ["(10-15)% increased Duration", "+(20-40) to Strength"],
                )
            ]
        },
    )

    [candidate] = find_candidates(db, LEAGUE)

    assert candidate.item_name == "Headhunter Heavy Belt"
    assert candidate.name == "Headhunter"
    assert candidate.unique_type == "UniqueAccessories"
    assert candidate.mod_text == "+(20-40) to Strength"
    assert (candidate.roll_low, candidate.roll_high, candidate.score) == (20, 40, 2.0)
    assert (candidate.price_divine, candidate.listing_count) == (1.0, 10)


def test_find_candidates_builds_two_links(
    db: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    add_strength_stat(db)
    fake_unique_lines(
        monkeypatch,
        {
            "UniqueAccessories": [
                unique_line("Headhunter Heavy Belt", ["+(20-40) to Strength"])
            ]
        },
    )

    [candidate] = find_candidates(db, LEAGUE)

    assert (candidate.worst_max, candidate.best_min) == (24, 36)
    assert candidate.worst_url is not None
    assert candidate.best_url is not None
    assert "/poe2/Runes%20of%20Aldur?q=" in candidate.worst_url
    worst = search_of(candidate.worst_url)
    best = search_of(candidate.best_url)
    assert worst["term"] == best["term"] == "Headhunter Heavy Belt"
    assert worst["status"] == {"option": "securable"}
    assert worst["stats"] == [
        {
            "type": "and",
            "value": {},
            "filters": [{"id": STRENGTH_STAT, "value": {"max": 24}}],
        }
    ]
    assert best["stats"] == [
        {
            "type": "and",
            "value": {},
            "filters": [{"id": STRENGTH_STAT, "value": {"min": 36}}],
        }
    ]


def test_find_candidates_reads_each_line_of_a_mod(
    db: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    db.add(
        Mod(
            id="explicit.stat_rarity",
            text="#% increased Rarity of Items found",
            source="explicit",
        )
    )
    db.commit()
    fake_unique_lines(
        monkeypatch,
        {
            "UniqueArmours": [
                unique_line(
                    "Loreweave Elegant Robe",
                    [
                        "(9-85)% increased Rarity of Items found\n"
                        "Your other Modifiers to Rarity of Items found do not apply"
                    ],
                )
            ]
        },
    )

    [candidate] = find_candidates(db, LEAGUE)

    assert candidate.mod_text == "(9-85)% increased Rarity of Items found"
    assert candidate.worst_url is not None


@pytest.mark.parametrize(
    "mod_text",
    ["+(1-3) Charm Slots", "Adds (5-10) to (20-40) Physical Damage"],
    ids=["no_trade_stat", "two_ranges"],
)
def test_find_candidates_without_one_trade_stat_has_no_links(
    db: Session, monkeypatch: pytest.MonkeyPatch, mod_text: str
) -> None:
    # The trade site has the two-range stat, but one roll can't be searched for.
    db.add(
        Mod(
            id="explicit.stat_added_physical",
            text="Adds # to # Physical Damage",
            source="explicit",
        )
    )
    db.commit()
    fake_unique_lines(
        monkeypatch,
        {"UniqueArmours": [unique_line("Pragmatism Rawhide Belt", [mod_text])]},
    )

    [candidate] = find_candidates(db, LEAGUE)

    assert candidate.mod_text == mod_text
    assert candidate.worst_url is None
    assert candidate.best_url is None
    assert candidate.worst_max is None
    assert candidate.best_min is None


def test_find_candidates_below_rule_left_out(
    db: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    fake_unique_lines(
        monkeypatch,
        {
            "UniqueWeapons": [
                # Wide, but too cheap.
                unique_line("Cheap Shortsword", ["+(20-40) to Strength"], price=0.4),
                # Expensive enough for a wide range, not for a narrow one.
                unique_line("Narrow Longsword", ["+(20-26) to Strength"], price=5),
                unique_line("Fixed Spear", ["+20 to Strength"], price=100),
            ]
        },
    )

    assert find_candidates(db, LEAGUE) == []


def test_find_candidates_most_expensive_first(
    db: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    fake_unique_lines(
        monkeypatch,
        {
            "UniqueWeapons": [
                unique_line("Cheap Shortsword", ["+(20-40) to Strength"])
            ],
            "UniqueJewels": [
                unique_line("Rich Sapphire", ["+(20-40) to Strength"], price=50)
            ],
        },
    )

    candidates = find_candidates(db, LEAGUE)

    assert [candidate.item_name for candidate in candidates] == [
        "Rich Sapphire",
        "Cheap Shortsword",
    ]


def test_find_candidates_logs_how_many(
    db: Session, monkeypatch: pytest.MonkeyPatch, caplog: pytest.LogCaptureFixture
) -> None:
    add_strength_stat(db)
    fake_unique_lines(
        monkeypatch,
        {
            "UniqueAccessories": [
                unique_line("Headhunter Heavy Belt", ["+(20-40) to Strength"]),
                unique_line("Pragmatism Rawhide Belt", ["+(1-3) Charm Slots"]),
            ]
        },
    )
    caplog.set_level("INFO")

    find_candidates(db, LEAGUE)

    assert (
        "Found 2 price-range candidates in Runes of Aldur (1 without a trade link)"
        in caplog.text
    )


def test_find_candidates_within_a_day_uses_cache(
    db: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    asked = fake_unique_lines(
        monkeypatch,
        {
            "UniqueAccessories": [
                unique_line("Headhunter Heavy Belt", ["+(20-40) to Strength"])
            ]
        },
    )

    first = find_candidates(db, LEAGUE)
    second = find_candidates(db, LEAGUE)

    assert second == first
    # Every category once, for the first call only.
    assert asked == list(UNIQUE_TYPES)


def test_find_candidates_after_a_day_computes_again(
    db: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    asked = fake_unique_lines(
        monkeypatch,
        {
            "UniqueAccessories": [
                unique_line("Headhunter Heavy Belt", ["+(20-40) to Strength"])
            ]
        },
    )
    old = find_candidates(db, LEAGUE)
    price_ranges.candidate_cache[LEAGUE] = CachedCandidates(
        old, time.monotonic() - CACHE_SECONDS - 1
    )

    find_candidates(db, LEAGUE)

    assert asked == list(UNIQUE_TYPES) * 2


def test_find_candidates_empty_list_not_cached(
    db: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    asked = fake_unique_lines(monkeypatch, {})

    assert find_candidates(db, LEAGUE) == []
    find_candidates(db, LEAGUE)

    assert asked == list(UNIQUE_TYPES) * 2
    assert price_ranges.candidate_cache == {}


def test_find_candidates_unavailable_returns_old_list(
    db: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    fake_unique_lines(
        monkeypatch,
        {
            "UniqueAccessories": [
                unique_line("Headhunter Heavy Belt", ["+(20-40) to Strength"])
            ]
        },
    )
    old = find_candidates(db, LEAGUE)
    # Make the list older than a day, then take poe.ninja down.
    price_ranges.candidate_cache[LEAGUE] = CachedCandidates(
        old, time.monotonic() - CACHE_SECONDS - 1
    )
    monkeypatch.setattr(price_ranges, "get_unique_lines", poe_ninja_down)

    assert find_candidates(db, LEAGUE) == old


def test_find_candidates_unavailable_without_list_raises(
    db: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(price_ranges, "get_unique_lines", poe_ninja_down)

    with pytest.raises(MarketDataUnavailableError):
        find_candidates(db, LEAGUE)
