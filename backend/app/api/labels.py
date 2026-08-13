from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.auth.deps import get_current_user
from app.auth.permissions import require_board_role
from app.database import get_db
from app.models import Label, User
from app.models.enums import WorkspaceRole
from app.schemas.label import LabelCreate, LabelOut, LabelUpdate
from app.services import label_service

router = APIRouter(tags=["labels"])


def _label_or_404(db: Session, label_id: str) -> Label:
    label = db.get(Label, label_id)
    if not label:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Label not found")
    return label


@router.get("/boards/{board_id}/labels", response_model=list[LabelOut])
def list_labels(board_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    require_board_role(db, board_id, user, WorkspaceRole.VIEWER)
    return label_service.list_labels(db, board_id)


@router.post("/boards/{board_id}/labels", response_model=LabelOut, status_code=201)
def create_label(
    board_id: str, payload: LabelCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    require_board_role(db, board_id, user, WorkspaceRole.MEMBER)
    return label_service.create_label(db, board_id, payload)


@router.patch("/labels/{label_id}", response_model=LabelOut)
def update_label(
    label_id: str, payload: LabelUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    label = _label_or_404(db, label_id)
    require_board_role(db, label.board_id, user, WorkspaceRole.MEMBER)
    return label_service.update_label(db, label_id, payload)


@router.delete("/labels/{label_id}", status_code=204)
def delete_label(label_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    label = _label_or_404(db, label_id)
    require_board_role(db, label.board_id, user, WorkspaceRole.MEMBER)
    label_service.delete_label(db, label_id)
    return None
