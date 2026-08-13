from datetime import datetime

from pydantic import BaseModel, Field

from app.schemas.label import LabelOut
from app.schemas.list_column import ListOut
from app.schemas.workspace import WorkspaceMemberOut


class BoardCreate(BaseModel):
    workspace_id: str
    name: str = Field(min_length=1, max_length=160)
    description: str | None = None
    background: str = "gradient-violet"


class BoardUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=160)
    description: str | None = None
    background: str | None = None
    is_archived: bool | None = None


class BoardOut(BaseModel):
    id: str
    workspace_id: str
    name: str
    description: str | None
    background: str
    is_archived: bool
    is_starred: bool
    created_by: str
    created_at: datetime
    updated_at: datetime
    member_count: int
    card_count: int


class BoardDetailOut(BoardOut):
    lists: list[ListOut]
    labels: list[LabelOut]
    members: list[WorkspaceMemberOut]
