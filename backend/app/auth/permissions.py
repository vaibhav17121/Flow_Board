"""Workspace-role based authorization helpers, shared by every router that touches
a workspace or something scoped to one (boards, lists, cards, ...).
"""
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models import Board, User, Workspace, WorkspaceMember
from app.models.enums import WorkspaceRole

# Higher number = more privilege.
ROLE_RANK = {
    WorkspaceRole.VIEWER: 0,
    WorkspaceRole.MEMBER: 1,
    WorkspaceRole.ADMIN: 2,
    WorkspaceRole.OWNER: 3,
}


def get_workspace_or_404(db: Session, workspace_id: str) -> Workspace:
    workspace = db.get(Workspace, workspace_id)
    if not workspace or workspace.deleted_at:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Workspace not found")
    return workspace


def get_membership(db: Session, workspace_id: str, user_id: str) -> WorkspaceMember | None:
    return (
        db.query(WorkspaceMember)
        .filter(WorkspaceMember.workspace_id == workspace_id, WorkspaceMember.user_id == user_id)
        .first()
    )


def require_workspace_role(
    db: Session, workspace_id: str, user: User, min_role: WorkspaceRole = WorkspaceRole.VIEWER
) -> WorkspaceMember:
    membership = get_membership(db, workspace_id, user.id)
    if not membership:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "You are not a member of this workspace")
    if ROLE_RANK[membership.role] < ROLE_RANK[min_role]:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "You don't have permission to do this")
    return membership


def get_board_or_404(db: Session, board_id: str) -> Board:
    board = db.get(Board, board_id)
    if not board or board.deleted_at:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Board not found")
    return board


def require_board_role(db: Session, board_id: str, user: User, min_role: WorkspaceRole = WorkspaceRole.VIEWER) -> Board:
    """Board access is derived from workspace membership: every workspace member can
    see every board in that workspace, gated by their workspace role."""
    board = get_board_or_404(db, board_id)
    require_workspace_role(db, board.workspace_id, user, min_role)
    return board
