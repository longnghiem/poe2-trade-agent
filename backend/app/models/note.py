"""A user's own markdown notes, written on the Utils page. Private to the user, kept until
they delete them."""

import uuid
from datetime import datetime

from sqlalchemy import Text
from sqlmodel import Field, SQLModel

from app.models.template import utc_now


class NoteIn(SQLModel):
    """What the client sends to backend to create or replace a note."""

    title: str = Field(min_length=1, max_length=100)
    # Markdown. Links to the user's templates look like [name](template:<template id>).
    body: str = Field(default="", max_length=20_000)


class Note(SQLModel, table=True):
    """A saved note."""

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    owner_id: uuid.UUID = Field(foreign_key="user.id", index=True, ondelete="CASCADE")
    title: str = Field(max_length=100)
    # A Postgres text column has no length limit; NoteIn checks the length.
    body: str = Field(default="", sa_type=Text)
    created_at: datetime = Field(default_factory=utc_now)
    updated_at: datetime = Field(default_factory=utc_now)


class NotePublic(NoteIn):
    """What the API returns for a note."""

    id: uuid.UUID
    created_at: datetime
    updated_at: datetime
