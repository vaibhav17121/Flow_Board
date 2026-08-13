import json
from datetime import datetime

from pydantic import BaseModel, computed_field

from app.schemas.user import UserOut


class ActivityOut(BaseModel):
    id: str
    card_id: str | None
    board_id: str | None
    workspace_id: str | None
    user: UserOut
    action: str
    meta_raw: str | None
    created_at: datetime

    @computed_field
    @property
    def meta(self) -> dict | None:
        if not self.meta_raw:
            return None
        try:
            return json.loads(self.meta_raw)
        except (ValueError, TypeError):
            return None

    @classmethod
    def from_model(cls, activity) -> "ActivityOut":
        return cls(
            id=activity.id,
            card_id=activity.card_id,
            board_id=activity.board_id,
            workspace_id=activity.workspace_id,
            user=UserOut.model_validate(activity.user),
            action=activity.action.value if hasattr(activity.action, "value") else activity.action,
            meta_raw=activity.meta,
            created_at=activity.created_at,
        )
