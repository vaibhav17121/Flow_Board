from fastapi import HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.auth.permissions import get_membership, get_workspace_or_404
from app.models import Board, User, Workspace, WorkspaceMember
from app.models.enums import NotificationType, WorkspaceRole
from app.schemas.workspace import WorkspaceCreate, WorkspaceUpdate
from app.services.notification_service import notify


def _counts(db: Session, workspace_id: str) -> tuple[int, int]:
    member_count = db.query(func.count(WorkspaceMember.id)).filter(
        WorkspaceMember.workspace_id == workspace_id
    ).scalar() or 0
    board_count = db.query(func.count(Board.id)).filter(
        Board.workspace_id == workspace_id, Board.deleted_at.is_(None)
    ).scalar() or 0
    return member_count, board_count


def to_workspace_out(db: Session, workspace: Workspace, user_id: str) -> dict:
    membership = get_membership(db, workspace.id, user_id)
    member_count, board_count = _counts(db, workspace.id)
    return {
        "id": workspace.id,
        "name": workspace.name,
        "description": workspace.description,
        "icon_color": workspace.icon_color,
        "created_by": workspace.created_by,
        "created_at": workspace.created_at,
        "updated_at": workspace.updated_at,
        "my_role": membership.role if membership else WorkspaceRole.VIEWER,
        "member_count": member_count,
        "board_count": board_count,
    }


def list_workspaces_for_user(db: Session, user: User) -> list[dict]:
    workspaces = (
        db.query(Workspace)
        .join(WorkspaceMember, WorkspaceMember.workspace_id == Workspace.id)
        .filter(WorkspaceMember.user_id == user.id, Workspace.deleted_at.is_(None))
        .order_by(Workspace.created_at)
        .all()
    )
    return [to_workspace_out(db, w, user.id) for w in workspaces]


def create_workspace(db: Session, user: User, payload: WorkspaceCreate) -> dict:
    workspace = Workspace(
        name=payload.name.strip(),
        description=payload.description,
        icon_color=payload.icon_color,
        created_by=user.id,
    )
    db.add(workspace)
    db.flush()
    membership = WorkspaceMember(workspace_id=workspace.id, user_id=user.id, role=WorkspaceRole.OWNER)
    db.add(membership)
    db.commit()
    db.refresh(workspace)
    return to_workspace_out(db, workspace, user.id)


def update_workspace(db: Session, workspace_id: str, payload: WorkspaceUpdate, user: User) -> dict:
    workspace = get_workspace_or_404(db, workspace_id)
    if payload.name is not None:
        workspace.name = payload.name.strip()
    if payload.description is not None:
        workspace.description = payload.description
    if payload.icon_color is not None:
        workspace.icon_color = payload.icon_color
    db.commit()
    db.refresh(workspace)
    return to_workspace_out(db, workspace, user.id)


def delete_workspace(db: Session, workspace_id: str) -> None:
    from datetime import datetime, timezone

    workspace = get_workspace_or_404(db, workspace_id)
    workspace.deleted_at = datetime.now(timezone.utc)
    db.commit()


def list_members(db: Session, workspace_id: str) -> list[WorkspaceMember]:
    return (
        db.query(WorkspaceMember)
        .filter(WorkspaceMember.workspace_id == workspace_id)
        .order_by(WorkspaceMember.created_at)
        .all()
    )


def invite_member(db: Session, workspace_id: str, email: str, role: WorkspaceRole, actor: User) -> WorkspaceMember:
    user = db.query(User).filter(User.email == email.strip().lower()).first()
    if not user:
        raise HTTPException(
            status.HTTP_404_NOT_FOUND,
            "No Flowboard account exists for that email yet. Ask them to register, then invite them.",
        )
    existing = get_membership(db, workspace_id, user.id)
    if existing:
        raise HTTPException(status.HTTP_409_CONFLICT, "This person is already a member of the workspace")
    membership = WorkspaceMember(workspace_id=workspace_id, user_id=user.id, role=role)
    db.add(membership)
    workspace = get_workspace_or_404(db, workspace_id)
    notify(
        db,
        user.id,
        NotificationType.WORKSPACE_INVITE,
        f"{actor.name} added you to “{workspace.name}”",
        actor_id=actor.id,
        link="/boards",
    )
    db.commit()
    db.refresh(membership)
    return membership


def change_member_role(
    db: Session, workspace_id: str, member_id: str, new_role: WorkspaceRole, acting_user: User
) -> WorkspaceMember:
    member = (
        db.query(WorkspaceMember)
        .filter(WorkspaceMember.id == member_id, WorkspaceMember.workspace_id == workspace_id)
        .first()
    )
    if not member:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Member not found")
    if member.role == WorkspaceRole.OWNER and member.user_id != acting_user.id:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "The workspace owner's role can't be changed by others")
    if new_role != WorkspaceRole.OWNER and member.user_id == acting_user.id and member.role == WorkspaceRole.OWNER:
        owners_left = (
            db.query(func.count(WorkspaceMember.id))
            .filter(WorkspaceMember.workspace_id == workspace_id, WorkspaceMember.role == WorkspaceRole.OWNER)
            .scalar()
        )
        if owners_left <= 1:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "A workspace needs at least one owner")
    member.role = new_role
    db.commit()
    db.refresh(member)
    return member


def remove_member(db: Session, workspace_id: str, member_id: str) -> None:
    member = (
        db.query(WorkspaceMember)
        .filter(WorkspaceMember.id == member_id, WorkspaceMember.workspace_id == workspace_id)
        .first()
    )
    if not member:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Member not found")
    if member.role == WorkspaceRole.OWNER:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "The workspace owner can't be removed")
    db.delete(member)
    db.commit()
