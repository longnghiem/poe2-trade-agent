"""Keeps the currency ratios of the challenge league fresh: right after startup and then every hour, it reads them from
poe.ninja."""

import asyncio
import logging

from app.services.poe_ninja import (
    MarketDataUnavailableError,
    fetch_ratios,
    get_challenge_league,
)

logger = logging.getLogger(__name__)

# poe.ninja gets new Currency Exchange numbers once an hour.
JOB_INTERVAL_SECONDS = 60 * 60


def refresh_challenge_ratios() -> None:
    """Read the challenge league's ratios. Other leagues' ratios are read only when someone asks for them."""
    league = get_challenge_league()
    if league is None:
        logger.info("No challenge league on poe.ninja; no currency ratios to refresh")
        return
    try:
        fetch_ratios(league)
    except MarketDataUnavailableError:
        # fetch_ratios has logged why; the next run is in an hour.
        return


async def run_ratio_job() -> None:
    """Refresh the ratios now and then every hour, until the app stops and cancels the task."""
    logger.info(
        "Currency ratio job started; it runs every %d minutes",
        JOB_INTERVAL_SECONDS // 60,
    )
    while True:
        try:
            # The poe.ninja calls block, so they run in a worker thread while the server answers requests.
            await asyncio.to_thread(refresh_challenge_ratios)
        except Exception:
            # One failed run mustn't stop the job for good; the next run is in an hour.
            logger.exception("The currency ratio job failed")
        await asyncio.sleep(JOB_INTERVAL_SECONDS)
