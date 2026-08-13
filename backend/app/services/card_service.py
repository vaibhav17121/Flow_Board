from datetime import datetime, timezone

from fastapi import HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload, selectinload

from app.models import Board, BoardList, Card, CardLabel, CardMember, Checklist
from app.models.enums import ActivityAction, NotificationType
from app.schemas.card import CardCreate, CardUpdate
from app.services.activity_service import log_activity
from app.services.notification_service import notify


def _card_query(db: Session):
    return db.query(Card).options(
        selectinload(Card.assignees).joinedload(CardMember.user),
        selectinload(Card.label_links).joinedload(CardLabel.label),
        selectinload(Card.checklists).selectinload(Checklist.items),
        selectinload(Card.comments),
        selectinload(Card.attachments),
    )


def get_card_or_404(db: Session, card_id: str) -> Card:
    card = _card_query(db).filter(Card.id == card_id).first()
    if not card or card.deleted_at:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Card not found")
    return card


def list_cards_for_workspace(db: Session, workspace_id: str) -> list[dict]:
    """Flattened, board/list-labeled card list used by the workspace-wide Calendar/Timeline views."""
    from app.schemas.card_context import CardWithContextOut

    cards = (
        _card_query(db)
        .join(BoardList, BoardList.id == Card.list_id)
        .join(Board, Board.id == BoardList.board_id)
        .filter(
            Board.workspace_id == workspace_id,
            Board.deleted_at.is_(None),
            Board.is_archived.is_(False),
            Card.deleted_at.is_(None),
            Card.is_archived.is_(False),
        )
        .options(selectinload(Card.board_list).joinedload(BoardList.board))
        .all()
    )
    return [
        CardWithContextOut.from_model(card, card.board_list.board.id, card.board_list.board.name, card.board_list.name)
        for card in cards
    ]


def get_board_for_card(db: Session, card: Card) -> Board:
    board_list = db.get(BoardList, card.list_id)
    board = db.get(Board, board_list.board_id) if board_list else None
    if not board:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Board not found")
    return board


def create_card(db: Session, user_id: str, payload: CardCreate) -> Card:
    board_list = db.get(BoardList, payload.list_id)
    if not board_list or board_list.deleted_at:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "List not found")
    board = db.get(Board, board_list.board_id)

    max_position = (
        db.query(func.max(Card.position))
        .filter(Card.list_id == payload.list_id, Card.is_archived.is_(False))
        .scalar()
    )
    card = Card(
        list_id=payload.list_id,
        title=payload.title.strip(),
        description=payload.description,
        priority=payload.priority,
        due_date=payload.due_date,
        start_date=payload.start_date,
        position=(max_position or 0) + 1,
        created_by=user_id,
        completed_at=datetime.now(timezone.utc) if board_list.is_done_list else None,
    )
    db.add(card)
    db.flush()
    log_activity(
        db,
        user_id,
        ActivityAction.CARD_CREATED,
        card_id=card.id,
        board_id=board.id,
        workspace_id=board.workspace_id,
        meta={"card": card.title, "list": board_list.name},
    )
    db.commit()
    return get_card_or_404(db, card.id)


def update_card(db: Session, card_id: str, payload: CardUpdate, user_id: str) -> Card:
    card = get_card_or_404(db, card_id)
    board = get_board_for_card(db, card)
    changes = payload.model_dump(exclude_unset=True)

    if "list_id" in changes and changes["list_id"] != card.list_id:
        new_list = db.get(BoardList, changes["list_id"])
        if not new_list:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Target list not found")
        old_list = db.get(BoardList, card.list_id)
        card.list_id = new_list.id
        card.completed_at = datetime.now(timezone.utc) if new_list.is_done_list else None
        log_activity(
            db,
            user_id,
            ActivityAction.CARD_MOVED,
            card_id=card.id,
            board_id=board.id,
            workspace_id=board.workspace_id,
            meta={"card": card.title, "from": old_list.name if old_list else "", "to": new_list.name},
        )
        recipients = {a.user_id for a in card.assignees}
        for recipient_id in recipients:
            notify(
                db,
                recipient_id,
                NotificationType.CARD_MOVED,
                f"“{card.title}” moved to {new_list.name}",
                actor_id=user_id,
                link=f"/boards/{board.id}?card={card.id}",
            )

    if "due_date" in changes and changes["due_date"] != card.due_date:
        log_activity(
            db,
            user_id,
            ActivityAction.DUE_DATE_CHANGED,
            card_id=card.id,
            board_id=board.id,
            workspace_id=board.workspace_id,
            meta={"card": card.title},
        )

    for field in ("title", "description", "priority", "due_date", "start_date", "position", "is_archived"):
        if field in changes:
            setattr(card, field, changes[field])
    if changes.get("title"):
        card.title = card.title.strip()

    db.commit()
    return get_card_or_404(db, card_id)


def duplicate_card(db: Session, card_id: str, user_id: str) -> Card:
    original = get_card_or_404(db, card_id)
    max_position = (
        db.query(func.max(Card.position)).filter(Card.list_id == original.list_id, Card.is_archived.is_(False)).scalar()
    )
    copy = Card(
        list_id=original.list_id,
        title=f"{original.title} (copy)",
        description=original.description,
        priority=original.priority,
        due_date=original.due_date,
        start_date=original.start_date,
        position=(max_position or 0) + 1,
        created_by=user_id,
    )
    db.add(copy)
    db.flush()
    for link in original.label_links:
        db.add(CardLabel(card_id=copy.id, label_id=link.label_id))
    for assignee in original.assignees:
        db.add(CardMember(card_id=copy.id, user_id=assignee.user_id))
    for checklist in original.checklists:
        new_checklist = Checklist(card_id=copy.id, title=checklist.title, position=checklist.position)
        db.add(new_checklist)
        db.flush()
        from app.models import ChecklistItem

        for item in checklist.items:
            db.add(
                ChecklistItem(
                    checklist_id=new_checklist.id, text=item.text, is_complete=item.is_complete, position=item.position
                )
            )
    db.commit()
    return get_card_or_404(db, copy.id)


def archive_card(db: Session, card_id: str, archived: bool, user_id: str) -> Card:
    card = get_card_or_404(db, card_id)
    board = get_board_for_card(db, card)
    card.is_archived = archived
    log_activity(
        db,
        user_id,
        ActivityAction.CARD_ARCHIVED if archived else ActivityAction.CARD_UPDATED,
        card_id=card.id,
        board_id=board.id,
        workspace_id=board.workspace_id,
        meta={"card": card.title},
    )
    db.commit()
    return get_card_or_404(db, card_id)


def delete_card(db: Session, card_id: str, user_id: str) -> dict:
    card = get_card_or_404(db, card_id)
    board = get_board_for_card(db, card)
    snapshot = {"title": card.title, "list_id": card.list_id, "position": card.position}
    card.deleted_at = datetime.now(timezone.utc)
    log_activity(
        db,
        user_id,
        ActivityAction.CARD_DELETED,
        card_id=card.id,
        board_id=board.id,
        workspace_id=board.workspace_id,
        meta={"card": card.title},
    )
    db.commit()
    return snapshot


def restore_card(db: Session, card_id: str) -> Card:
    card = db.get(Card, card_id)
    if not card:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Card not found")
    card.deleted_at = None
    db.commit()
    return get_card_or_404(db, card_id)


def assign_member(db: Session, card_id: str, target_user_id: str, actor_id: str) -> Card:
    card = get_card_or_404(db, card_id)
    board = get_board_for_card(db, card)
    existing = db.query(CardMember).filter(CardMember.card_id == card_id, CardMember.user_id == target_user_id).first()
    if existing:
        return card
    db.add(CardMember(card_id=card_id, user_id=target_user_id))
    log_activity(
        db,
        actor_id,
        ActivityAction.MEMBER_ASSIGNED,
        card_id=card_id,
        board_id=board.id,
        workspace_id=board.workspace_id,
        meta={"card": card.title},
    )
    notify(
        db,
        target_user_id,
        NotificationType.ASSIGNED,
        f"You were assigned to “{card.title}”",
        actor_id=actor_id,
        link=f"/boards/{board.id}?card={card_id}",
    )
    db.commit()
    return get_card_or_404(db, card_id)


def unassign_member(db: Session, card_id: str, target_user_id: str, actor_id: str) -> Card:
    card = get_card_or_404(db, card_id)
    board = get_board_for_card(db, card)
    db.query(CardMember).filter(CardMember.card_id == card_id, CardMember.user_id == target_user_id).delete()
    log_activity(
        db,
        actor_id,
        ActivityAction.MEMBER_UNASSIGNED,
        card_id=card_id,
        board_id=board.id,
        workspace_id=board.workspace_id,
        meta={"card": card.title},
    )
    db.commit()
    return get_card_or_404(db, card_id)


def add_label(db: Session, card_id: str, label_id: str, actor_id: str) -> Card:
    card = get_card_or_404(db, card_id)
    board = get_board_for_card(db, card)
    existing = db.query(CardLabel).filter(CardLabel.card_id == card_id, CardLabel.label_id == label_id).first()
    if existing:
        return card
    db.add(CardLabel(card_id=card_id, label_id=label_id))
    log_activity(
        db,
        actor_id,
        ActivityAction.LABEL_ADDED,
        card_id=card_id,
        board_id=board.id,
        workspace_id=board.workspace_id,
        meta={"card": card.title},
    )
    db.commit()
    return get_card_or_404(db, card_id)


def remove_label(db: Session, card_id: str, label_id: str, actor_id: str) -> Card:
    card = get_card_or_404(db, card_id)
    board = get_board_for_card(db, card)
    db.query(CardLabel).filter(CardLabel.card_id == card_id, CardLabel.label_id == label_id).delete()
    log_activity(
        db,
        actor_id,
        ActivityAction.LABEL_REMOVED,
        card_id=card_id,
        board_id=board.id,
        workspace_id=board.workspace_id,
        meta={"card": card.title},
    )
    db.commit()
    return get_card_or_404(db, card_id)
