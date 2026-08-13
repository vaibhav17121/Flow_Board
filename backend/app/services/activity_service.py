import json

from sqlalchemy.orm import Session

from app.models import Activity
from app.models.enums import ActivityAction


def log_activity(
    db: Session,
    user_id: str,
    action: ActivityAction,
    *,
    card_id: str | None = None,
    board_id: str | None = None,
    workspace_id: str | None = None,
    meta: dict | None = None,
) -> Activity:
    activity = Activity(
        user_id=user_id,
        action=action,
        card_id=card_id,
        board_id=board_id,
        workspace_id=workspace_id,
        meta=json.dumps(meta) if meta else None,
    )
    db.add(activity)
    db.flush()
    return activity
