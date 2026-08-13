from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.auth.deps import get_current_user
from app.auth.permissions import require_workspace_role
from app.database import get_db
from app.models import Checklist, User
from app.models.enums import WorkspaceRole
from app.schemas.checklist import (
    ChecklistCreate,
    ChecklistItemCreate,
    ChecklistItemOut,
    ChecklistItemUpdate,
    ChecklistOut,
)
from app.services import card_service, checklist_service

router = APIRouter(tags=["checklists"])


def _require_card_access(db: Session, card_id: str, user: User, min_role: WorkspaceRole):
    card = card_service.get_card_or_404(db, card_id)
    board = card_service.get_board_for_card(db, card)
    require_workspace_role(db, board.workspace_id, user, min_role)


def _require_checklist_access(db: Session, checklist_id: str, user: User, min_role: WorkspaceRole) -> Checklist:
    checklist = db.get(Checklist, checklist_id)
    if not checklist:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Checklist not found")
    _require_card_access(db, checklist.card_id, user, min_role)
    return checklist


@router.post("/cards/{card_id}/checklists", response_model=ChecklistOut, status_code=201)
def create_checklist(
    card_id: str, payload: ChecklistCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    _require_card_access(db, card_id, user, WorkspaceRole.MEMBER)
    return checklist_service.create_checklist(db, card_id, payload.title)


@router.delete("/checklists/{checklist_id}", status_code=204)
def delete_checklist(checklist_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    _require_checklist_access(db, checklist_id, user, WorkspaceRole.MEMBER)
    checklist_service.delete_checklist(db, checklist_id)
    return None


@router.post("/checklists/{checklist_id}/items", response_model=ChecklistItemOut, status_code=201)
def add_item(
    checklist_id: str,
    payload: ChecklistItemCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    _require_checklist_access(db, checklist_id, user, WorkspaceRole.MEMBER)
    return checklist_service.add_item(db, checklist_id, payload.text, user.id)


@router.patch("/checklist-items/{item_id}", response_model=ChecklistItemOut)
def update_item(
    item_id: str,
    payload: ChecklistItemUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    from app.models import ChecklistItem

    item = db.get(ChecklistItem, item_id)
    if not item:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Checklist item not found")
    _require_checklist_access(db, item.checklist_id, user, WorkspaceRole.MEMBER)
    return checklist_service.update_item(db, item_id, payload.text, payload.is_complete, user.id)


@router.delete("/checklist-items/{item_id}", status_code=204)
def delete_item(item_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    from app.models import ChecklistItem

    item = db.get(ChecklistItem, item_id)
    if not item:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Checklist item not found")
    _require_checklist_access(db, item.checklist_id, user, WorkspaceRole.MEMBER)
    checklist_service.delete_item(db, item_id)
    return None
