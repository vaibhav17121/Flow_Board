from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.auth.deps import get_current_user
from app.auth.permissions import get_workspace_or_404, require_workspace_role
from app.database import get_db
from app.models import User
from app.models.enums import WorkspaceRole
from app.schemas.card_context import CardWithContextOut
from app.schemas.workspace import (
    ChangeRoleRequest,
    InviteMemberRequest,
    WorkspaceCreate,
    WorkspaceMemberOut,
    WorkspaceOut,
    WorkspaceUpdate,
)
from app.services import card_service, workspace_service

router = APIRouter(prefix="/workspaces", tags=["workspaces"])


@router.get("", response_model=list[WorkspaceOut])
def list_workspaces(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return workspace_service.list_workspaces_for_user(db, user)


@router.post("", response_model=WorkspaceOut, status_code=201)
def create_workspace(
    payload: WorkspaceCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    return workspace_service.create_workspace(db, user, payload)


@router.get("/{workspace_id}", response_model=WorkspaceOut)
def get_workspace(
    workspace_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    require_workspace_role(db, workspace_id, user, WorkspaceRole.VIEWER)
    workspace = get_workspace_or_404(db, workspace_id)
    return workspace_service.to_workspace_out(db, workspace, user.id)


@router.get("/{workspace_id}/cards", response_model=list[CardWithContextOut])
def list_workspace_cards(
    workspace_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    require_workspace_role(db, workspace_id, user, WorkspaceRole.VIEWER)
    return card_service.list_cards_for_workspace(db, workspace_id)


@router.patch("/{workspace_id}", response_model=WorkspaceOut)
def update_workspace(
    workspace_id: str,
    payload: WorkspaceUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    require_workspace_role(db, workspace_id, user, WorkspaceRole.ADMIN)
    return workspace_service.update_workspace(db, workspace_id, payload, user)


@router.delete("/{workspace_id}", status_code=204)
def delete_workspace(
    workspace_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    require_workspace_role(db, workspace_id, user, WorkspaceRole.OWNER)
    workspace_service.delete_workspace(db, workspace_id)
    return None


@router.get("/{workspace_id}/members", response_model=list[WorkspaceMemberOut])
def list_members(
    workspace_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    require_workspace_role(db, workspace_id, user, WorkspaceRole.VIEWER)
    return workspace_service.list_members(db, workspace_id)


@router.post("/{workspace_id}/members", response_model=WorkspaceMemberOut, status_code=201)
def invite_member(
    workspace_id: str,
    payload: InviteMemberRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    require_workspace_role(db, workspace_id, user, WorkspaceRole.ADMIN)
    if payload.role == WorkspaceRole.OWNER:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Invited members can't be given the owner role")
    return workspace_service.invite_member(db, workspace_id, payload.email, payload.role, user)


@router.patch("/{workspace_id}/members/{member_id}", response_model=WorkspaceMemberOut)
def change_member_role(
    workspace_id: str,
    member_id: str,
    payload: ChangeRoleRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    require_workspace_role(db, workspace_id, user, WorkspaceRole.ADMIN)
    return workspace_service.change_member_role(db, workspace_id, member_id, payload.role, user)


@router.delete("/{workspace_id}/members/{member_id}", status_code=204)
def remove_member(
    workspace_id: str,
    member_id: str,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    require_workspace_role(db, workspace_id, user, WorkspaceRole.ADMIN)
    workspace_service.remove_member(db, workspace_id, member_id)
    return None
