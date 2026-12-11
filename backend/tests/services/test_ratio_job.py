import asyncio
import threading

import pytest
from fastapi.testclient import TestClient

from app import main
from app.core.config import settings
from app.services import ratio_job
from app.services.poe_ninja import MarketDataUnavailableError
from app.services.ratio_job import refresh_challenge_ratios


class StopJob(BaseException):
    """Ends the endless job loop in a test. It isn't an Exception, so the job's `except Exception` lets it through."""


def fake_fetch_ratios(
    monkeypatch: pytest.MonkeyPatch, fails: bool = False
) -> list[str]:
    """Replace fetch_ratios, which raises if `fails`. Returns the leagues asked, in order."""
    asked: list[str] = []

    def fetch_ratios(league: str) -> None:
        asked.append(league)
        if fails:
            raise MarketDataUnavailableError(f"No currency ratios for {league}")

    monkeypatch.setattr(ratio_job, "fetch_ratios", fetch_ratios)
    return asked


def test_refresh_challenge_ratios_reads_only_challenge_league(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setattr(ratio_job, "get_challenge_league", lambda: "Runes of Aldur")
    asked = fake_fetch_ratios(monkeypatch)

    refresh_challenge_ratios()

    assert asked == ["Runes of Aldur"]


def test_refresh_challenge_ratios_between_leagues_reads_nothing_and_logs(
    monkeypatch: pytest.MonkeyPatch, caplog: pytest.LogCaptureFixture
) -> None:
    monkeypatch.setattr(ratio_job, "get_challenge_league", lambda: None)
    asked = fake_fetch_ratios(monkeypatch)

    refresh_challenge_ratios()

    assert asked == []
    assert "No challenge league on poe.ninja" in caplog.text


def test_refresh_challenge_ratios_poe_ninja_fails_does_not_raise(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setattr(ratio_job, "get_challenge_league", lambda: "Runes of Aldur")
    asked = fake_fetch_ratios(monkeypatch, fails=True)

    refresh_challenge_ratios()

    assert asked == ["Runes of Aldur"]


def test_run_ratio_job_failed_run_logs_and_goes_on(
    monkeypatch: pytest.MonkeyPatch, caplog: pytest.LogCaptureFixture
) -> None:
    # The thread each run ran in.
    runs: list[int] = []

    def refresh_challenge_ratios() -> None:
        runs.append(threading.get_ident())
        if len(runs) == 1:
            raise RuntimeError("a bug in the first run")
        raise StopJob

    monkeypatch.setattr(ratio_job, "refresh_challenge_ratios", refresh_challenge_ratios)
    monkeypatch.setattr(ratio_job, "JOB_INTERVAL_SECONDS", 0)

    with pytest.raises(StopJob):
        asyncio.run(ratio_job.run_ratio_job())

    assert len(runs) == 2
    # The runs didn't block the event loop, which runs the server.
    assert threading.get_ident() not in runs
    assert "The currency ratio job failed" in caplog.text


def test_lifespan_job_enabled_starts_job(monkeypatch: pytest.MonkeyPatch) -> None:
    started: list[int] = []

    async def run_ratio_job() -> None:
        started.append(1)

    monkeypatch.setattr(settings, "RATIO_JOB_ENABLED", True)
    monkeypatch.setattr(main, "run_ratio_job", run_ratio_job)

    with TestClient(main.app):
        pass

    assert started == [1]


def test_lifespan_job_disabled_does_not_start_job(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    async def run_ratio_job() -> None:
        pytest.fail("the job was started")

    monkeypatch.setattr(main, "run_ratio_job", run_ratio_job)

    with TestClient(main.app):
        pass
