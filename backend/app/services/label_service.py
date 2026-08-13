from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models import Label
from app.schemas.label import LabelCreate, LabelUpdate


def list_labels(db: Session, board_id: str) -> list[Label]:
    return db.query(Label).filter(Label.board_id == board_id).order_by(Label.created_at).all()


def create_label(db: Session, board_id: str, payload: LabelCreate) -> Label:
    label = Label(board_id=board_id, name=payload.name.strip(), color=payload.color)
    db.add(label)
    db.commit()
    db.refresh(label)
    return label


def update_label(db: Session, label_id: str, payload: LabelUpdate) -> Label:
    label = db.get(Label, label_id)
    if not label:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Label not found")
    if payload.name is not None:
        label.name = payload.name.strip()
    if payload.color is not None:
        label.color = payload.color
    db.commit()
    db.refresh(label)
    return label


def delete_label(db: Session, label_id: str) -> None:
    label = db.get(Label, label_id)
    if not label:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Label not found")
    db.delete(label)
    db.commit()
