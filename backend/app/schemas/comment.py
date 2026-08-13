from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.user import UserOut


class CommentCreate(BaseModel):
    body: str = Field(min_length=1, max_length=5000)
    mentioned_user_ids: list[str] = Field(default_factory=list)


class CommentUpdate(BaseModel):
    body: str = Field(min_length=1, max_length=5000)


class CommentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    card_id: str
    user: UserOut
    body: str
    created_at: datetime
    updated_at: datetime
