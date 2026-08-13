from datetime import datetime

from pydantic import BaseModel, Field

from app.models.enums import Priority
from app.schemas.attachment import AttachmentOut
from app.schemas.checklist import ChecklistOut
from app.schemas.comment import CommentOut
from app.schemas.label import LabelOut
from app.schemas.user import UserOut


class CardCreate(BaseModel):
    list_id: str
    title: str = Field(min_length=1, max_length=255)
    description: str | None = None
    priority: Priority = Priority.MEDIUM
    due_date: datetime | None = None
    start_date: datetime | None = None


class CardUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=255)
    description: str | None = None
    priority: Priority | None = None
    due_date: datetime | None = None
    start_date: datetime | None = None
    list_id: str | None = None
    position: float | None = None
    is_archived: bool | None = None


class CardMoveRequest(BaseModel):
    list_id: str
    position: float


class AssignMemberRequest(BaseModel):
    user_id: str


class AddLabelRequest(BaseModel):
    label_id: str


class CardOut(BaseModel):
    id: str
    list_id: str
    title: str
    description: str | None
    position: float
    priority: Priority
    start_date: datetime | None
    due_date: datetime | None
    completed_at: datetime | None
    is_archived: bool
    created_by: str
    created_at: datetime
    updated_at: datetime
    assignees: list[UserOut]
    labels: list[LabelOut]
    checklist_total: int
    checklist_done: int
    comment_count: int
    attachment_count: int

    @classmethod
    def from_model(cls, card) -> "CardOut":
        checklist_total = sum(len(cl.items) for cl in card.checklists)
        checklist_done = sum(1 for cl in card.checklists for item in cl.items if item.is_complete)
        return cls(
            id=card.id,
            list_id=card.list_id,
            title=card.title,
            description=card.description,
            position=card.position,
            priority=card.priority,
            start_date=card.start_date,
            due_date=card.due_date,
            completed_at=card.completed_at,
            is_archived=card.is_archived,
            created_by=card.created_by,
            created_at=card.created_at,
            updated_at=card.updated_at,
            assignees=[UserOut.model_validate(a.user) for a in card.assignees],
            labels=[LabelOut.model_validate(ll.label) for ll in card.label_links],
            checklist_total=checklist_total,
            checklist_done=checklist_done,
            comment_count=sum(1 for c in card.comments if not c.deleted_at),
            attachment_count=len(card.attachments),
        )


class CardDetailOut(CardOut):
    checklists: list[ChecklistOut]
    comments: list[CommentOut]
    attachments: list[AttachmentOut]

    @classmethod
    def from_model(cls, card) -> "CardDetailOut":
        base = CardOut.from_model(card)
        return cls(
            **base.model_dump(),
            checklists=[ChecklistOut.model_validate(cl) for cl in sorted(card.checklists, key=lambda c: c.position)],
            comments=[
                CommentOut.model_validate(c) for c in sorted(card.comments, key=lambda c: c.created_at) if not c.deleted_at
            ],
            attachments=[AttachmentOut.from_model(a) for a in card.attachments],
        )
