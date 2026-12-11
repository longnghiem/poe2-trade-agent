"""The user's own markdown notes (the Notes tab of the Utils page). Only the owner sees them."""

from fastapi import APIRouter, status
from sqlmodel import col, select

from app.api.deps import CurrentUser, OwnedNote, SessionDep
from app.models import Note, NoteIn, NotePublic
from app.models.template import utc_now

router = APIRouter(prefix="/notes", tags=["notes"])


@router.get("", response_model=list[NotePublic])
def list_my_notes(session: SessionDep, current_user: CurrentUser) -> list[Note]:
    """Your notes, sorted by title, so editing one doesn't move it in the list."""
    statement = (
        select(Note).where(Note.owner_id == current_user.id).order_by(col(Note.title))
    )
    return list(session.exec(statement).all())


@router.post("", response_model=NotePublic, status_code=status.HTTP_201_CREATED)
def create_note(body: NoteIn, session: SessionDep, current_user: CurrentUser) -> Note:
    note = Note(**body.model_dump(), owner_id=current_user.id)
    session.add(note)
    session.commit()
    session.refresh(note)
    return note


@router.put("/{note_id}", response_model=NotePublic)
def update_note(body: NoteIn, note: OwnedNote, session: SessionDep) -> Note:
    """Replace the title and the body."""
    note.sqlmodel_update(body.model_dump())
    note.updated_at = utc_now()
    session.add(note)
    session.commit()
    session.refresh(note)
    return note


@router.delete("/{note_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_note(note: OwnedNote, session: SessionDep) -> None:
    session.delete(note)
    session.commit()
