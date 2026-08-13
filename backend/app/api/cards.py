from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth.deps import get_current_user
from app.auth.permissions import require_workspace_role
from app.database import get_db
from app.models import BoardList, User
from app.models.enums import WorkspaceRole
from app.schemas.activity import ActivityOut
from app.schemas.card import AddLabelRequest, AssignMemberRequest, CardCreate, CardDetailOut, CardOut, CardUpdate
from app.services import card_service, list_service

router = APIRouter(prefix="/cards", tags=["cards"])


def _require_list_access(db: Session, list_id: str, user: User, min_role: WorkspaceRole) -> BoardList:
    from app.models import Board

    board_list = list_service.get_list_or_404(db, list_id)
    board_obj = db.get(Board, board_list.board_id)
    require_workspace_role(db, board_obj.workspace_id, user, min_role)
    return board_list


@router.post("", response_model=CardOut, status_code=201)
def create_card(payload: CardCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    _require_list_access(db, payload.list_id, user, WorkspaceRole.MEMBER)
    card = card_service.create_card(db, user.id, payload)
    return CardOut.from_model(card)


@router.get("/{card_id}", response_model=CardDetailOut)
def get_card(card_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    card = card_service.get_card_or_404(db, card_id)
    board = card_service.get_board_for_card(db, card)
    require_workspace_role(db, board.workspace_id, user, WorkspaceRole.VIEWER)
    return CardDetailOut.from_model(card)


@router.patch("/{card_id}", response_model=CardOut)
def update_card(
    card_id: str, payload: CardUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    card = card_service.get_card_or_404(db, card_id)
    board = card_service.get_board_for_card(db, card)
    require_workspace_role(db, board.workspace_id, user, WorkspaceRole.MEMBER)
    updated = card_service.update_card(db, card_id, payload, user.id)
    return CardOut.from_model(updated)


@router.post("/{card_id}/duplicate", response_model=CardOut, status_code=201)
def duplicate_card(card_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    card = card_service.get_card_or_404(db, card_id)
    board = card_service.get_board_for_card(db, card)
    require_workspace_role(db, board.workspace_id, user, WorkspaceRole.MEMBER)
    copy = card_service.duplicate_card(db, card_id, user.id)
    return CardOut.from_model(copy)


@router.post("/{card_id}/archive", response_model=CardOut)
def archive_card(card_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    card = card_service.get_card_or_404(db, card_id)
    board = card_service.get_board_for_card(db, card)
    require_workspace_role(db, board.workspace_id, user, WorkspaceRole.MEMBER)
    updated = card_service.archive_card(db, card_id, True, user.id)
    return CardOut.from_model(updated)


@router.post("/{card_id}/unarchive", response_model=CardOut)
def unarchive_card(card_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    card = card_service.get_card_or_404(db, card_id)
    board = card_service.get_board_for_card(db, card)
    require_workspace_role(db, board.workspace_id, user, WorkspaceRole.MEMBER)
    updated = card_service.archive_card(db, card_id, False, user.id)
    return CardOut.from_model(updated)


@router.delete("/{card_id}", status_code=200)
def delete_card(card_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    card = card_service.get_card_or_404(db, card_id)
    board = card_service.get_board_for_card(db, card)
    require_workspace_role(db, board.workspace_id, user, WorkspaceRole.MEMBER)
    snapshot = card_service.delete_card(db, card_id, user.id)
    return {"detail": "Card deleted", **snapshot}


@router.post("/{card_id}/restore", response_model=CardOut)
def restore_card(card_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    from app.models import Card

    raw = db.get(Card, card_id)
    if raw:
        board = card_service.get_board_for_card(db, raw)
        require_workspace_role(db, board.workspace_id, user, WorkspaceRole.MEMBER)
    restored = card_service.restore_card(db, card_id)
    return CardOut.from_model(restored)


@router.post("/{card_id}/members", response_model=CardOut)
def assign_member(
    card_id: str, payload: AssignMemberRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    card = card_service.get_card_or_404(db, card_id)
    board = card_service.get_board_for_card(db, card)
    require_workspace_role(db, board.workspace_id, user, WorkspaceRole.MEMBER)
    updated = card_service.assign_member(db, card_id, payload.user_id, user.id)
    return CardOut.from_model(updated)


@router.delete("/{card_id}/members/{target_user_id}", response_model=CardOut)
def unassign_member(
    card_id: str, target_user_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    card = card_service.get_card_or_404(db, card_id)
    board = card_service.get_board_for_card(db, card)
    require_workspace_role(db, board.workspace_id, user, WorkspaceRole.MEMBER)
    updated = card_service.unassign_member(db, card_id, target_user_id, user.id)
    return CardOut.from_model(updated)


@router.post("/{card_id}/labels", response_model=CardOut)
def add_label(
    card_id: str, payload: AddLabelRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    card = card_service.get_card_or_404(db, card_id)
    board = card_service.get_board_for_card(db, card)
    require_workspace_role(db, board.workspace_id, user, WorkspaceRole.MEMBER)
    updated = card_service.add_label(db, card_id, payload.label_id, user.id)
    return CardOut.from_model(updated)


@router.delete("/{card_id}/labels/{label_id}", response_model=CardOut)
def remove_label(card_id: str, label_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    card = card_service.get_card_or_404(db, card_id)
    board = card_service.get_board_for_card(db, card)
    require_workspace_role(db, board.workspace_id, user, WorkspaceRole.MEMBER)
    updated = card_service.remove_label(db, card_id, label_id, user.id)
    return CardOut.from_model(updated)


@router.get("/{card_id}/activity", response_model=list[ActivityOut])
def card_activity(card_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    from app.models import Activity
    from sqlalchemy.orm import joinedload

    card = card_service.get_card_or_404(db, card_id)
    board = card_service.get_board_for_card(db, card)
    require_workspace_role(db, board.workspace_id, user, WorkspaceRole.VIEWER)
    activities = (
        db.query(Activity)
        .options(joinedload(Activity.user))
        .filter(Activity.card_id == card_id)
        .order_by(Activity.created_at.desc())
        .all()
    )
    return [ActivityOut.from_model(a) for a in activities]
