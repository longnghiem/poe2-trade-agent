"""Finds uniques whose price may depend strongly on one mod's roll ("price-range candidates") and builds trade links
to their low and high rolls. The list is kept in memory for a day per league."""

import logging
import math
import re
import time
from dataclasses import dataclass
from typing import get_args

from sqlmodel import Session, select

from app.models import (
    Mod,
    ModFilter,
    PriceRangeCandidate,
    StatGroup,
    TradeSearch,
    UniqueType,
)
from app.services.poe_ninja import MarketDataUnavailableError
from app.services.trade_link import build_trade_url
from app.services.unique_prices import UniqueLine, get_unique_lines

logger = logging.getLogger(__name__)

CACHE_SECONDS = 24 * 60 * 60
# Every unique category, in poe.ninja's order.
UNIQUE_TYPES: tuple[UniqueType, ...] = get_args(UniqueType)
# A roll range in a mod text, e.g. "(10-20)", "(5.01-7.46)" or "(-2-10)".
ROLL_RANGE = re.compile(r"\((-?\d+(?:\.\d+)?)-(-?\d+(?:\.\d+)?)\)")

# A unique is a candidate with a wide range at a low price, or a narrower range at a high price.
WIDE_SCORE, WIDE_MIN_PRICE = 2.0, 0.5
NARROW_SCORE, NARROW_MIN_PRICE = 1.25, 10.0
# The worst link asks for the bottom fifth of the range, the best link for the top fifth.
WORST_SHARE, BEST_SHARE = 0.2, 0.8
# Stats with a "(Local)" version that is only on weapons: on armour they are global.
WEAPON_ONLY_LOCAL = ("Attack Speed", "Accuracy")


@dataclass(frozen=True)
class RollRange:
    """One "(low-high)" in a mod text."""

    low: float
    high: float
    # Decimals of the roll's step: 0 for "(10-20)", 2 for "(0.15-0.2)".
    decimals: int

    @property
    def score(self) -> float:
        """How many times bigger the best roll is than the worst."""
        return self.high / self.low


@dataclass
class CachedCandidates:
    """One league's list from the last time it was computed."""

    candidates: list[PriceRangeCandidate]
    computed_at: float


# The last list computed for each league.
candidate_cache: dict[str, CachedCandidates] = {}


def _decimals(number: str) -> int:
    return len(number.partition(".")[2])


def roll_ranges(mod_text: str) -> list[RollRange]:
    """The roll ranges in a mod text that start above 0; the others, like "(0-10)" or "(-2-10)", have no score."""
    return [
        RollRange(float(low), float(high), max(_decimals(low), _decimals(high)))
        for low, high in ROLL_RANGE.findall(mod_text)
        if float(low) > 0
    ]


def is_candidate(score: float, price_divine: float) -> bool:
    """Wide enough for its price: a score of 2 from 0.5 Divine, or a score of 1.25 from 10 Divine."""
    return (score >= WIDE_SCORE and price_divine >= WIDE_MIN_PRICE) or (
        score >= NARROW_SCORE and price_divine >= NARROW_MIN_PRICE
    )


def cut_offs(roll: RollRange) -> tuple[float, float]:
    """The worst link's max and the best link's min: the bottom and the top fifth of the range, on the roll's step.

    (10-20) gives 12 and 18; (0.15-0.2) gives 0.16 and 0.19. A range of only a few steps, like (2-3), gives its
    two ends, so the links never overlap.
    """
    step = 10.0**-roll.decimals
    span = roll.high - roll.low
    # round(..., 6) removes float noise first: 6.000000000000001 steps must round up to 6, not 7.
    worst_max = math.ceil(round((roll.low + WORST_SHARE * span) / step, 6)) * step
    best_min = math.floor(round((roll.low + BEST_SHARE * span) / step, 6)) * step
    if worst_max >= best_min:
        return roll.low, roll.high
    return round(worst_max, roll.decimals), round(best_min, roll.decimals)


def _without_plus(text: str) -> str:
    # The trade site writes some stats "+# to Strength" and others "# to Strength"; without the "+" both match.
    return text.replace("+#", "#")


def trade_text(mod_text: str) -> str:
    """The mod as the trade site's stat list writes it, without "+" before "#": "+(10-20) to Strength" gives
    "# to Strength"."""
    return _without_plus(ROLL_RANGE.sub("#", mod_text))


def load_explicit_stats(session: Session) -> dict[str, str]:
    """Every explicit trade stat id by its text without "+" before "#", e.g. {"# to Strength": "explicit.stat_…"}."""
    mods = session.exec(select(Mod).where(Mod.source == "explicit")).all()
    return {_without_plus(mod.text): mod.id for mod in mods}


def _prefers_local(unique_type: UniqueType, text: str) -> bool:
    """Whether the trade site lists the stat as "... (Local)" on this item: weapons and armour show their own stats
    without that word."""
    if unique_type == "UniqueWeapons":
        return True
    return unique_type == "UniqueArmours" and not any(
        word in text for word in WEAPON_ONLY_LOCAL
    )


def find_stat_id(
    stats: dict[str, str], unique_type: UniqueType, mod_text: str
) -> str | None:
    """The mod's explicit trade stat id, its "(Local)" version on weapons and armour when there is one; None if the
    trade site has no such stat."""
    text = trade_text(mod_text)
    local = stats.get(f"{text} (Local)") if _prefers_local(unique_type, text) else None
    return local or stats.get(text)


def _trade_link(league: str, item_name: str, mod_filter: ModFilter) -> str:
    """A trade search for the unique on its base type, with one stat filter."""
    search = TradeSearch(
        search_text=item_name, stat_groups=[StatGroup(mod_filters=[mod_filter])]
    )
    return build_trade_url(league, search)


def _candidate(
    stats: dict[str, str], league: str, unique_type: UniqueType, line: UniqueLine
) -> PriceRangeCandidate | None:
    """The line as a candidate, with the mod that has the widest range; None if it doesn't pass the rule."""
    # poe.ninja joins some mods into one text, one mod per line.
    mod_texts = [text for mod in line.explicit_mods for text in mod.splitlines()]
    widest = max(
        ((text, roll) for text in mod_texts for roll in roll_ranges(text)),
        key=lambda pair: pair[1].score,
        default=None,
    )
    if widest is None:
        return None
    mod_text, roll = widest
    price = line.price
    if not is_candidate(roll.score, price.price_divine):
        return None
    candidate = PriceRangeCandidate(
        item_name=price.item_name,
        name=price.name,
        unique_type=unique_type,
        mod_text=mod_text,
        roll_low=roll.low,
        roll_high=roll.high,
        score=roll.score,
        price_divine=price.price_divine,
        listing_count=price.listing_count,
    )
    # A mod with two ranges, like "Adds (1-4) to (8-12) Physical Damage", can't be searched by one roll.
    if len(ROLL_RANGE.findall(mod_text)) != 1:
        return candidate
    stat_id = find_stat_id(stats, unique_type, mod_text)
    if stat_id is None:
        logger.debug('No explicit trade stat for "%s"', mod_text)
        return candidate
    worst_max, best_min = cut_offs(roll)
    label = trade_text(mod_text)
    candidate.worst_url = _trade_link(
        league, price.item_name, ModFilter(stat_id=stat_id, label=label, max=worst_max)
    )
    candidate.best_url = _trade_link(
        league, price.item_name, ModFilter(stat_id=stat_id, label=label, min=best_min)
    )
    candidate.worst_max = worst_max
    candidate.best_min = best_min
    return candidate


def find_candidates(session: Session, league: str) -> list[PriceRangeCandidate]:
    """The league's price-range candidates, the most expensive first, computed at most once a day.

    If poe.ninja can't be read, the last list is returned; with no list yet, raises MarketDataUnavailableError.
    """
    cached = candidate_cache.get(league)
    if cached is not None and time.monotonic() - cached.computed_at < CACHE_SECONDS:
        return cached.candidates
    try:
        lines = [
            (unique_type, line)
            for unique_type in UNIQUE_TYPES
            for line in get_unique_lines(league, unique_type)
        ]
    except MarketDataUnavailableError:
        if cached is None:
            raise
        # get_unique_lines has logged why.
        return cached.candidates
    stats = load_explicit_stats(session)
    candidates = sorted(
        (
            candidate
            for unique_type, line in lines
            if (candidate := _candidate(stats, league, unique_type, line)) is not None
        ),
        key=lambda candidate: candidate.price_divine,
        reverse=True,
    )
    without_links = sum(candidate.worst_url is None for candidate in candidates)
    logger.info(
        "Found %d price-range candidates in %s (%d without a trade link)",
        len(candidates),
        league,
        without_links,
    )
    # An empty list isn't kept: a new league's prices appear on poe.ninja some hours after it starts.
    if candidates:
        candidate_cache[league] = CachedCandidates(candidates, time.monotonic())
    return candidates
