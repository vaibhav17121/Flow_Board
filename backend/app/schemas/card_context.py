from datetime import datetime

from pydantic import BaseModel

from app.models.enums import Priority
from app.schemas.label import LabelOut
from app.schemas.user import UserOut


class CardWithContextOut(BaseModel):
    id: str
    title: str
    board_id: str
    board_name: str
    list_id: str
    list_name: str
    priority: Priority
    start_date: datetime | None
    due_date: datetime | None
    completed_at: datetime | None
    assignees: list[UserOut]
    labels: list[LabelOut]

    @classmethod
    def from_model(cls, card, board_id: str, board_name: str, list_name: str) -> "CardWithContextOut":
        return cls(
            id=card.id,
            title=card.title,
            board_id=board_id,
            board_name=board_name,
            list_id=card.list_id,
            list_name=list_name,
            priority=card.priority,
            start_date=card.start_date,
            due_date=card.due_date,
            completed_at=card.completed_at,
            assignees=[UserOut.model_validate(a.user) for a in card.assignees],
            labels=[LabelOut.model_validate(ll.label) for ll in card.label_links],
        )