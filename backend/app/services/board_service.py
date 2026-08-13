from fastapi import HTTPException, status
from sqlalchemy import func, or_
from sqlalchemy.orm import Session, joinedload, selectinload

from app.auth.permissions import get_board_or_404
from app.models import (
    Board,
    BoardList,
    BoardMember,
    BoardStar,
    Card,
    CardLabel,
    CardMember,
    Checklist,
    Label,
    User,
    WorkspaceMember,
)
from app.models.enums import ActivityAction
from app.schemas.board import BoardCreate, BoardUpdate
from app.services.activity_service import log_activity


def _counts(db: Session, board_id: str) -> tuple[int, int]:
    member_count = db.query(func.count(BoardMember.id)).filter(BoardMember.board_id == board_id).scalar() or 0
    card_count = (
        db.query(func.count(Card.id))
        .join(BoardList, BoardList.id == Card.list_id)
        .filter(BoardList.board_id == board_id, Card.deleted_at.is_(None), Card.is_archived.is_(False))
        .scalar()
        or 0
    )
    return member_count, card_count


def to_board_out(db: Session, board: Board, user_id: str) -> dict:
    member_count, card_count = _counts(db, board.id)
    is_starred = (
        db.query(BoardStar).filter(BoardStar.board_id == board.id, BoardStar.user_id == user_id).first()
        is not None
    )
    return {
        "id": board.id,
        "workspace_id": board.workspace_id,
        "name": board.name,
        "description": board.description,
        "background": board.background,
        "is_archived": board.is_archived,
        "is_starred": is_starred,
        "created_by": board.created_by,
        "created_at": board.created_at,
        "updated_at": board.updated_at,
        "member_count": member_count,
        "card_count": card_count,
    }


def list_boards(
    db: Session,
    workspace_id: str,
    user_id: str,
    search: str | None = None,
    starred_only: bool = False,
    include_archived: bool = False,
) -> list[dict]:
    query = db.query(Board).filter(Board.workspace_id == workspace_id, Board.deleted_at.is_(None))
    if not include_archived:
        query = query.filter(Board.is_archived.is_(False))
    if search:
        query = query.filter(or_(Board.name.ilike(f"%{search}%"), Board.description.ilike(f"%{search}%")))
    boards = query.order_by(Board.created_at).all()
    results = [to_board_out(db, b, user_id) for b in boards]
    if starred_only:
        results = [r for r in results if r["is_starred"]]
    return results


def create_board(db: Session, user: User, payload: BoardCreate) -> dict:
    board = Board(
        workspace_id=payload.workspace_id,
        name=payload.name.strip(),
        description=payload.description,
        background=payload.background,
        created_by=user.id,
    )
    db.add(board)
    db.flush()
    db.add(BoardMember(board_id=board.id, user_id=user.id))

    for name, color in [
        ("Bug", "rose"),
        ("Feature", "violet"),
        ("Improvement", "sky"),
        ("Urgent", "amber"),
        ("Documentation", "teal"),
    ]:
        db.add(Label(board_id=board.id, name=name, color=color))

    for i, list_name in enumerate(["Backlog", "To Do", "In Progress", "Review", "Done"]):
        db.add(
            BoardList(
                board_id=board.id, name=list_name, position=float(i), is_done_list=(list_name == "Done")
            )
        )

    log_activity(
        db,
        user.id,
        ActivityAction.BOARD_CREATED,
        board_id=board.id,
        workspace_id=board.workspace_id,
        meta={"board": board.name},
    )
    db.commit()
    db.refresh(board)
    return to_board_out(db, board, user.id)


def get_board_detail(db: Session, board_id: str, user_id: str) -> dict:
    board = (
        db.query(Board)
        .options(
            selectinload(Board.lists).selectinload(BoardList.cards).selectinload(Card.assignees).joinedload(CardMember.user),
            selectinload(Board.lists).selectinload(BoardList.cards).selectinload(Card.label_links).joinedload(CardLabel.label),
            selectinload(Board.lists).selectinload(BoardList.cards).selectinload(Card.checklists).selectinload(Checklist.items),
            selectinload(Board.lists).selectinload(BoardList.cards).selectinload(Card.comments),
            selectinload(Board.lists).selectinload(BoardList.cards).selectinload(Card.attachments),
            selectinload(Board.labels),
        )
        .filter(Board.id == board_id)
        .first()
    )
    if not board:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Board not found")

    from app.schemas.list_column import ListOut

    members = (
        db.query(WorkspaceMember)
        .filter(WorkspaceMember.workspace_id == board.workspace_id)
        .order_by(WorkspaceMember.created_at)
        .all()
    )
    lists = sorted([l for l in board.lists if not l.is_archived], key=lambda l: l.position)

    base = to_board_out(db, board, user_id)
    base["lists"] = [ListOut.from_model(l) for l in lists]
    base["labels"] = board.labels
    base["members"] = members
    return base


def update_board(db: Session, board_id: str, payload: BoardUpdate, user_id: str) -> dict:
    board = get_board_or_404(db, board_id)
    if payload.name is not None:
        board.name = payload.name.strip()
    if payload.description is not None:
        board.description = payload.description
    if payload.background is not None:
        board.background = payload.background
    if payload.is_archived is not None:
        board.is_archived = payload.is_archived
    db.commit()
    db.refresh(board)
    return to_board_out(db, board, user_id)


def delete_board(db: Session, board_id: str) -> None:
    from datetime import datetime, timezone

    board = get_board_or_404(db, board_id)
    board.deleted_at = datetime.now(timezone.utc)
    db.commit()


def toggle_star(db: Session, board_id: str, user_id: str) -> bool:
    existing = db.query(BoardStar).filter(BoardStar.board_id == board_id, BoardStar.user_id == user_id).first()
    if existing:
        db.delete(existing)
        db.commit()
        return False
    db.add(BoardStar(board_id=board_id, user_id=user_id))
    db.commit()
    return True


def duplicate_board(db: Session, board_id: str, user: User) -> dict:
    original = get_board_or_404(db, board_id)
    copy = Board(
        workspace_id=original.workspace_id,
        name=f"{original.name} (copy)",
        description=original.description,
        background=original.background,
        created_by=user.id,
    )
    db.add(copy)
    db.flush()
    db.add(BoardMember(board_id=copy.id, user_id=user.id))

    label_map: dict[str, str] = {}
    for label in db.query(Label).filter(Label.board_id == board_id).all():
        new_label = Label(board_id=copy.id, name=label.name, color=label.color)
        db.add(new_label)
        db.flush()
        label_map[label.id] = new_label.id

    lists = db.query(BoardList).filter(BoardList.board_id == board_id, BoardList.is_archived.is_(False)).order_by(
        BoardList.position
    ).all()
    for board_list in lists:
        new_list = BoardList(
            board_id=copy.id, name=board_list.name, position=board_list.position, is_done_list=board_list.is_done_list
        )
        db.add(new_list)
        db.flush()
        for card in sorted(board_list.cards, key=lambda c: c.position):
            if card.is_archived or card.deleted_at:
                continue
            new_card = Card(
                list_id=new_list.id,
                title=card.title,
                description=card.description,
                position=card.position,
                priority=card.priority,
                due_date=card.due_date,
                start_date=card.start_date,
                created_by=user.id,
            )
            db.add(new_card)
            db.flush()
            for link in card.label_links:
                if link.label_id in label_map:
                    from app.models import CardLabel

                    db.add(CardLabel(card_id=new_card.id, label_id=label_map[link.label_id]))

    log_activity(
        db,
        user.id,
        ActivityAction.BOARD_CREATED,
        board_id=copy.id,
        workspace_id=copy.workspace_id,
        meta={"board": copy.name},
    )
    db.commit()
    db.refresh(copy)
    return to_board_out(db, copy, user.id)
