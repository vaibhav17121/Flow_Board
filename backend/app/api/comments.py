from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth.deps import get_current_user
from app.auth.permissions import require_workspace_role
from app.database import get_db
from app.models import User
from app.models.enums import WorkspaceRole
from app.schemas.comment import CommentCreate, CommentOut, CommentUpdate
from app.services import card_service, comment_service

router = APIRouter(tags=["comments"])


@router.post("/cards/{card_id}/comments", response_model=CommentOut, status_code=201)
def create_comment(
    card_id: str, payload: CommentCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    card = card_service.get_card_or_404(db, card_id)
    board = card_service.get_board_for_card(db, card)
    require_workspace_role(db, board.workspace_id, user, WorkspaceRole.MEMBER)
    return comment_service.create_comment(db, card_id, user, payload.body, payload.mentioned_user_ids)


@router.patch("/comments/{comment_id}", response_model=CommentOut)
def update_comment(
    comment_id: str, payload: CommentUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    return comment_service.update_comment(db, comment_id, user.id, payload.body)


@router.delete("/comments/{comment_id}", status_code=204)
def delete_comment(comment_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    comment_service.delete_comment(db, comment_id, user.id)
    return None
