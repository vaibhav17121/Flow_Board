from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.models import Board, BoardList, Card, Comment, User, Workspace, WorkspaceMember


def _accessible_workspace_ids(db: Session, user_id: str) -> list[str]:
    return [row[0] for row in db.query(WorkspaceMember.workspace_id).filter(WorkspaceMember.user_id == user_id).all()]


def search(db: Session, user_id: str, query: str, limit: int = 8) -> dict:
    query = query.strip()
    if len(query) < 2:
        return {"boards": [], "cards": [], "members": [], "comments": []}

    workspace_ids = _accessible_workspace_ids(db, user_id)
    if not workspace_ids:
        return {"boards": [], "cards": [], "members": [], "comments": []}

    like = f"%{query}%"

    board_rows = (
        db.query(Board, Workspace.name)
        .join(Workspace, Workspace.id == Board.workspace_id)
        .filter(Board.workspace_id.in_(workspace_ids), Board.deleted_at.is_(None), Board.name.ilike(like))
        .limit(limit)
        .all()
    )
    boards = [
        {"id": b.id, "name": b.name, "workspace_id": b.workspace_id, "workspace_name": ws_name}
        for b, ws_name in board_rows
    ]

    card_rows = (
        db.query(Card, BoardList.name, Board.id, Board.name)
        .join(BoardList, BoardList.id == Card.list_id)
        .join(Board, Board.id == BoardList.board_id)
        .filter(Board.workspace_id.in_(workspace_ids), Card.deleted_at.is_(None), Card.title.ilike(like))
        .limit(limit)
        .all()
    )
    cards = [
        {"id": c.id, "title": c.title, "board_id": board_id, "board_name": board_name, "list_name": list_name}
        for c, list_name, board_id, board_name in card_rows
    ]

    member_rows = (
        db.query(User)
        .join(WorkspaceMember, WorkspaceMember.user_id == User.id)
        .filter(
            WorkspaceMember.workspace_id.in_(workspace_ids),
            or_(User.name.ilike(like), User.email.ilike(like)),
        )
        .distinct()
        .limit(limit)
        .all()
    )
    members = [{"id": u.id, "name": u.name, "email": u.email, "avatar_color": u.avatar_color} for u in member_rows]

    comment_rows = (
        db.query(Comment, Card.title, Card.id, Board.id, User.name)
        .join(Card, Card.id == Comment.card_id)
        .join(BoardList, BoardList.id == Card.list_id)
        .join(Board, Board.id == BoardList.board_id)
        .join(User, User.id == Comment.user_id)
        .filter(Board.workspace_id.in_(workspace_ids), Comment.deleted_at.is_(None), Comment.body.ilike(like))
        .limit(limit)
        .all()
    )
    comments = [
        {
            "id": comment.id,
            "body": comment.body,
            "card_id": card_id,
            "card_title": card_title,
            "board_id": board_id,
            "author_name": author_name,
        }
        for comment, card_title, card_id, board_id, author_name in comment_rows
    ]

    return {"boards": boards, "cards": cards, "members": members, "comments": comments}
