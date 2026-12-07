from fastapi import APIRouter, HTTPException, status
from sqlmodel import col, select

from app.api.deps import CurrentUser, OwnedTemplate, SessionDep
from app.models import FolderRename, Template, TemplateIn, TemplatePublic
from app.models.template import utc_now

router = APIRouter(prefix="/templates", tags=["templates"])

# Fields whose change doesn't count as changing the template (updated_at stays).
UNTIMED_FIELDS = {"is_public", "is_favorite"}


@router.post("", response_model=TemplatePublic, status_code=status.HTTP_201_CREATED)
def create_template(
    body: TemplateIn, session: SessionDep, current_user: CurrentUser
) -> Template:
    template = Template(**body.model_dump(), owner_id=current_user.id)
    session.add(template)
    session.commit()
    session.refresh(template)
    return template


@router.get("", response_model=list[TemplatePublic])
def list_my_templates(session: SessionDep, current_user: CurrentUser) -> list[Template]:
    statement = (
        select(Template)
        .where(Template.owner_id == current_user.id)
        .order_by(col(Template.updated_at).desc())
    )
    return list(session.exec(statement).all())


# Declared before the "/{template_id}" routes, so "folders" isn't read as a template id.
@router.put("/folders", response_model=list[TemplatePublic])
def rename_folder(
    body: FolderRename, session: SessionDep, current_user: CurrentUser
) -> list[Template]:
    """Move all your templates from one folder to another (an existing one merges them)."""
    statement = select(Template).where(
        Template.owner_id == current_user.id, Template.folder == body.old_name
    )
    templates = list(session.exec(statement).all())
    if not templates:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="No templates in this folder"
        )
    for template in templates:
        # The search doesn't change, so updated_at (the list's order) stays.
        template.folder = body.new_name
        session.add(template)
    session.commit()
    for template in templates:
        session.refresh(template)
    return templates


@router.get("/{template_id}", response_model=TemplatePublic)
def read_template(template: OwnedTemplate) -> Template:
    return template


@router.put("/{template_id}", response_model=TemplatePublic)
def update_template(
    body: TemplateIn, template: OwnedTemplate, session: SessionDep
) -> Template:
    """Replace all fields that the client may set."""
    fields = body.model_dump()
    # Publishing or starring doesn't change the template itself, so it keeps its place
    # in the "last changed first" list; any other change moves it to the top.
    is_changed = any(
        getattr(template, name) != value
        for name, value in fields.items()
        if name not in UNTIMED_FIELDS
    )
    template.sqlmodel_update(fields)
    if is_changed:
        template.updated_at = utc_now()
    session.add(template)
    session.commit()
    session.refresh(template)
    return template


@router.delete("/{template_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_template(template: OwnedTemplate, session: SessionDep) -> None:
    session.delete(template)
    session.commit()
