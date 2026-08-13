from fastapi import HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models import Card, Checklist, ChecklistItem
from app.models.enums import ActivityAction
from app.services.activity_service import log_activity
from app.services.card_service import get_board_for_card


def create_checklist(db: Session, card_id: str, title: str) -> Checklist:
    max_position = db.query(func.max(Checklist.position)).filter(Checklist.card_id == card_id).scalar()
    checklist = Checklist(card_id=card_id, title=title or "Checklist", position=(max_position or 0) + 1)
    db.add(checklist)
    db.commit()
    db.refresh(checklist)
    return checklist


def delete_checklist(db: Session, checklist_id: str) -> None:
    checklist = db.get(Checklist, checklist_id)
    if not checklist:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Checklist not found")
    db.delete(checklist)
    db.commit()


def add_item(db: Session, checklist_id: str, text: str, user_id: str) -> ChecklistItem:
    checklist = db.get(Checklist, checklist_id)
    if not checklist:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Checklist not found")
    max_position = db.query(func.max(ChecklistItem.position)).filter(ChecklistItem.checklist_id == checklist_id).scalar()
    item = ChecklistItem(checklist_id=checklist_id, text=text.strip(), position=(max_position or 0) + 1)
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


def update_item(db: Session, item_id: str, text: str | None, is_complete: bool | None, user_id: str) -> ChecklistItem:
    item = db.get(ChecklistItem, item_id)
    if not item:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Checklist item not found")
    checklist = db.get(Checklist, item.checklist_id)
    card = db.get(Card, checklist.card_id) if checklist else None

    if text is not None:
        item.text = text.strip()
    if is_complete is not None and is_complete != item.is_complete:
        item.is_complete = is_complete
        if card:
            board = get_board_for_card(db, card)
            log_activity(
                db,
                user_id,
                ActivityAction.CHECKLIST_ITEM_TOGGLED,
                card_id=card.id,
                board_id=board.id,
                workspace_id=board.workspace_id,
                meta={"card": card.title, "item": item.text, "complete": is_complete},
            )
    db.commit()
    db.refresh(item)
    return item


def delete_item(db: Session, item_id: str) -> None:
    item = db.get(ChecklistItem, item_id)
    if not item:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Checklist item not found")
    db.delete(item)
    db.commit()
