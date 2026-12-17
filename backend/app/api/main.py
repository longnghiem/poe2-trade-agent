"""Combines all API routers into one router, which the app mounts under /api/v1."""

from fastapi import APIRouter

from app.api.routes import (
    auth,
    confirmed_ranges,
    health,
    leagues,
    library,
    mods,
    notes,
    templates,
    trade_links,
    users,
    utils,
)

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(mods.router)
api_router.include_router(leagues.router)
api_router.include_router(templates.router)
api_router.include_router(trade_links.router)
api_router.include_router(library.router)
api_router.include_router(notes.router)
api_router.include_router(utils.router)
api_router.include_router(confirmed_ranges.router)
