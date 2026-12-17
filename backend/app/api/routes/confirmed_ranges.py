"""The user's confirmed price ranges: uniques whose cheap and expensive versions they checked on the trade site. Only
the owner sees them."""

from typing import Annotated

from fastapi import APIRouter, Query, status
from sqlmodel import col, select

from app.api.deps import CurrentUser, OwnedConfirmedRange, SessionDep
from app.models import (
    ConfirmedPriceRange,
    ConfirmedPriceRangeIn,
    ConfirmedPriceRangePublic,
)
from app.models.template import utc_now

router = APIRouter(prefix="/utils/confirmed-candidate", tags=["utils"])


@router.get("", response_model=list[ConfirmedPriceRangePublic])
def list_confirmed_ranges(
    session: SessionDep,
    current_user: CurrentUser,
    league: Annotated[str | None, Query(max_length=100)] = None,
) -> list[ConfirmedPriceRange]:
    """Your confirmed price ranges, the last changed first; only one league's when `league` is given."""
    statement = select(ConfirmedPriceRange).where(
        ConfirmedPriceRange.owner_id == current_user.id
    )
    if league is not None:
        statement = statement.where(ConfirmedPriceRange.league == league)
    statement = statement.order_by(col(ConfirmedPriceRange.updated_at).desc())
    return list(session.exec(statement).all())


@router.post(
    "", response_model=ConfirmedPriceRangePublic, status_code=status.HTTP_201_CREATED
)
def create_confirmed_range(
    body: ConfirmedPriceRangeIn, session: SessionDep, current_user: CurrentUser
) -> ConfirmedPriceRange:
    confirmed = ConfirmedPriceRange(**body.model_dump(), owner_id=current_user.id)
    session.add(confirmed)
    session.commit()
    session.refresh(confirmed)
    return confirmed


@router.put("/{range_id}", response_model=ConfirmedPriceRangePublic)
def update_confirmed_range(
    body: ConfirmedPriceRangeIn, confirmed: OwnedConfirmedRange, session: SessionDep
) -> ConfirmedPriceRange:
    """Replace all fields, e.g. with the prices seen later in the league."""
    confirmed.sqlmodel_update(body.model_dump())
    confirmed.updated_at = utc_now()
    session.add(confirmed)
    session.commit()
    session.refresh(confirmed)
    return confirmed


@router.delete("/{range_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_confirmed_range(confirmed: OwnedConfirmedRange, session: SessionDep) -> None:
    session.delete(confirmed)
    session.commit()
