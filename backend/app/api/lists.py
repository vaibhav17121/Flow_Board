from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth.deps import get_current_user
from app.auth.permissions import require_workspace_role
from app.database import get_db
from app.models import Board, User
from app.models.enums import WorkspaceRole
from app.schemas.list_column import ListCreate, ListOut, ListReorderRequest, ListUpdate
from app.services import list_service

router = APIRouter(prefix="/lists", tags=["lists"])


def _require_board_access(db: Session, board_id: str, user: User, min_role: WorkspaceRole):
    board = db.get(Board, board_id)
    if board:
        require_workspace_role(db, board.workspace_id, user, min_role)
    return board


@router.post("", response_model=ListOut, status_code=201)
def create_list(payload: ListCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    _require_board_access(db, payload.board_id, user, WorkspaceRole.MEMBER)
    board_list = list_service.create_list(db, user.id, payload)
    return ListOut.from_model(board_list)


@router.patch("/{list_id}", response_model=ListOut)
def update_list(
    list_id: str, payload: ListUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    board_list = list_service.get_list_or_404(db, list_id)
    _require_board_access(db, board_list.board_id, user, WorkspaceRole.MEMBER)
    updated = list_service.update_list(db, list_id, payload)
    return ListOut.from_model(updated)


@router.patch("/{list_id}/reorder", response_model=ListOut)
def reorder_list(
    list_id: str,
    payload: ListReorderRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    board_list = list_service.get_list_or_404(db, list_id)
    _require_board_access(db, board_list.board_id, user, WorkspaceRole.MEMBER)
    updated = list_service.reorder_list(db, list_id, payload.position)
    return ListOut.from_model(updated)


@router.delete("/{list_id}", status_code=204)
def delete_list(list_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    board_list = list_service.get_list_or_404(db, list_id)
    _require_board_access(db, board_list.board_id, user, WorkspaceRole.ADMIN)
    list_service.delete_list(db, list_id)
    return None
