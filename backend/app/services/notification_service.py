from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from app.models import Notification
from app.models.enums import NotificationType


def notify(
    db: Session,
    user_id: str,
    type_: NotificationType,
    message: str,
    *,
    actor_id: str | None = None,
    link: str | None = None,
) -> Notification | None:
    if actor_id == user_id:
        return None  # don't notify yourself
    notification = Notification(user_id=user_id, actor_id=actor_id, type=type_, message=message, link=link)
    db.add(notification)
    db.flush()
    return notification


def notify_many(
    db: Session,
    user_ids: set[str],
    type_: NotificationType,
    message: str,
    *,
    actor_id: str | None = None,
    link: str | None = None,
) -> None:
    for user_id in user_ids:
        notify(db, user_id, type_, message, actor_id=actor_id, link=link)


def list_notifications(db: Session, user_id: str, limit: int = 30) -> list[Notification]:
    return (
        db.query(Notification)
        .options(joinedload(Notification.actor))
        .filter(Notification.user_id == user_id)
        .order_by(Notification.created_at.desc())
        .limit(limit)
        .all()
    )


def unread_count(db: Session, user_id: str) -> int:
    return (
        db.query(func.count(Notification.id))
        .filter(Notification.user_id == user_id, Notification.is_read.is_(False))
        .scalar()
        or 0
    )


def mark_read(db: Session, user_id: str, notification_id: str) -> Notification | None:
    notification = (
        db.query(Notification)
        .filter(Notification.id == notification_id, Notification.user_id == user_id)
        .first()
    )
    if not notification:
        return None
    notification.is_read = True
    db.commit()
    db.refresh(notification)
    return notification


def mark_all_read(db: Session, user_id: str) -> None:
    db.query(Notification).filter(Notification.user_id == user_id, Notification.is_read.is_(False)).update(
        {"is_read": True}
    )
    db.commit()
