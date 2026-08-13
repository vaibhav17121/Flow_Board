from datetime import datetime, timezone

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models import Comment, User
from app.models.enums import ActivityAction, NotificationType
from app.services.activity_service import log_activity
from app.services.card_service import get_board_for_card, get_card_or_404
from app.services.notification_service import notify, notify_many


def create_comment(db: Session, card_id: str, user: User, body: str, mentioned_user_ids: list[str]) -> Comment:
    card = get_card_or_404(db, card_id)
    board = get_board_for_card(db, card)

    comment = Comment(card_id=card_id, user_id=user.id, body=body.strip())
    db.add(comment)
    db.flush()

    log_activity(
        db,
        user.id,
        ActivityAction.COMMENT_ADDED,
        card_id=card_id,
        board_id=board.id,
        workspace_id=board.workspace_id,
        meta={"card": card.title},
    )

    recipients = {a.user_id for a in card.assignees} | {card.created_by}
    notify_many(
        db,
        recipients,
        NotificationType.COMMENT,
        f"{user.name} commented on “{card.title}”",
        actor_id=user.id,
        link=f"/boards/{board.id}?card={card_id}",
    )
    for mentioned_id in mentioned_user_ids:
        notify(
            db,
            mentioned_id,
            NotificationType.MENTION,
            f"{user.name} mentioned you on “{card.title}”",
            actor_id=user.id,
            link=f"/boards/{board.id}?card={card_id}",
        )

    db.commit()
    db.refresh(comment)
    return comment


def update_comment(db: Session, comment_id: str, user_id: str, body: str) -> Comment:
    comment = db.get(Comment, comment_id)
    if not comment or comment.deleted_at:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Comment not found")
    if comment.user_id != user_id:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "You can only edit your own comments")
    comment.body = body.strip()
    db.commit()
    db.refresh(comment)
    return comment


def delete_comment(db: Session, comment_id: str, user_id: str) -> None:
    comment = db.get(Comment, comment_id)
    if not comment or comment.deleted_at:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Comment not found")
    if comment.user_id != user_id:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "You can only delete your own comments")
    comment.deleted_at = datetime.now(timezone.utc)
    db.commit()
