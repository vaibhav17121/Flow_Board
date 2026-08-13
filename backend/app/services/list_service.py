from fastapi import HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models import Board, BoardList
from app.models.enums import ActivityAction
from app.schemas.list_column import ListCreate, ListUpdate
from app.services.activity_service import log_activity


def get_list_or_404(db: Session, list_id: str) -> BoardList:
    board_list = db.get(BoardList, list_id)
    if not board_list or board_list.deleted_at:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "List not found")
    return board_list


def create_list(db: Session, user_id: str, payload: ListCreate) -> BoardList:
    board = db.get(Board, payload.board_id)
    if not board or board.deleted_at:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Board not found")

    max_position = (
        db.query(func.max(BoardList.position))
        .filter(BoardList.board_id == payload.board_id, BoardList.is_archived.is_(False))
        .scalar()
    )
    board_list = BoardList(
        board_id=payload.board_id,
        name=payload.name.strip(),
        position=(max_position or 0) + 1,
    )
    db.add(board_list)
    db.flush()
    log_activity(
        db,
        user_id,
        ActivityAction.LIST_CREATED,
        board_id=board.id,
        workspace_id=board.workspace_id,
        meta={"list": board_list.name, "board": board.name},
    )
    db.commit()
    db.refresh(board_list)
    return board_list


def update_list(db: Session, list_id: str, payload: ListUpdate) -> BoardList:
    board_list = get_list_or_404(db, list_id)
    if payload.name is not None:
        board_list.name = payload.name.strip()
    if payload.is_archived is not None:
        board_list.is_archived = payload.is_archived
    if payload.is_done_list is not None:
        board_list.is_done_list = payload.is_done_list
    db.commit()
    db.refresh(board_list)
    return board_list


def reorder_list(db: Session, list_id: str, position: float) -> BoardList:
    board_list = get_list_or_404(db, list_id)
    board_list.position = position
    db.commit()
    db.refresh(board_list)
    return board_list


def delete_list(db: Session, list_id: str) -> None:
    from datetime import datetime, timezone

    board_list = get_list_or_404(db, list_id)
    board_list.deleted_at = datetime.now(timezone.utc)
    board_list.is_archived = True
    db.commit()
