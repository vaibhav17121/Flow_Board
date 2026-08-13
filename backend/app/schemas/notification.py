from datetime import datetime

from pydantic import BaseModel

from app.schemas.user import UserOut


class NotificationOut(BaseModel):
    id: str
    type: str
    message: str
    link: str | None
    is_read: bool
    actor: UserOut | None
    created_at: datetime

    @classmethod
    def from_model(cls, n) -> "NotificationOut":
        return cls(
            id=n.id,
            type=n.type.value if hasattr(n.type, "value") else n.type,
            message=n.message,
            link=n.link,
            is_read=n.is_read,
            actor=UserOut.model_validate(n.actor) if n.actor else None,
            created_at=n.created_at,
        )


class UnreadCountOut(BaseModel):
    count: int
