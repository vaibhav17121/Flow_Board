from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth.deps import get_current_user
from app.auth.permissions import require_board_role, require_workspace_role
from app.database import get_db
from app.models import User
from app.models.enums import WorkspaceRole
from app.schemas.board import BoardCreate, BoardDetailOut, BoardOut, BoardUpdate
from app.services import board_service

router = APIRouter(prefix="/boards", tags=["boards"])


@router.get("", response_model=list[BoardOut])
def list_boards(
    workspace_id: str,
    search: str | None = None,
    starred: bool = False,
    include_archived: bool = False,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    require_workspace_role(db, workspace_id, user, WorkspaceRole.VIEWER)
    return board_service.list_boards(db, workspace_id, user.id, search, starred, include_archived)


@router.post("", response_model=BoardOut, status_code=201)
def create_board(payload: BoardCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    require_workspace_role(db, payload.workspace_id, user, WorkspaceRole.MEMBER)
    return board_service.create_board(db, user, payload)


@router.get("/{board_id}", response_model=BoardDetailOut)
def get_board(board_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    require_board_role(db, board_id, user, WorkspaceRole.VIEWER)
    return board_service.get_board_detail(db, board_id, user.id)


@router.patch("/{board_id}", response_model=BoardOut)
def update_board(
    board_id: str, payload: BoardUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    require_board_role(db, board_id, user, WorkspaceRole.MEMBER)
    return board_service.update_board(db, board_id, payload, user.id)


@router.delete("/{board_id}", status_code=204)
def delete_board(board_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    require_board_role(db, board_id, user, WorkspaceRole.ADMIN)
    board_service.delete_board(db, board_id)
    return None


@router.post("/{board_id}/star", response_model=dict)
def toggle_star(board_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    require_board_role(db, board_id, user, WorkspaceRole.VIEWER)
    is_starred = board_service.toggle_star(db, board_id, user.id)
    return {"is_starred": is_starred}


@router.post("/{board_id}/duplicate", response_model=BoardOut, status_code=201)
def duplicate_board(board_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    require_board_role(db, board_id, user, WorkspaceRole.MEMBER)
    return board_service.duplicate_board(db, board_id, user)
