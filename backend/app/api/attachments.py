from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.auth.deps import get_current_user
from app.auth.permissions import require_workspace_role
from app.database import get_db
from app.models import Attachment, User
from app.models.enums import ActivityAction, WorkspaceRole
from app.schemas.attachment import AttachmentOut
from app.services import attachment_service, card_service
from app.services.activity_service import log_activity

router = APIRouter(tags=["attachments"])


@router.post("/cards/{card_id}/attachments", response_model=AttachmentOut, status_code=201)
async def upload_attachment(
    card_id: str,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    card = card_service.get_card_or_404(db, card_id)
    board = card_service.get_board_for_card(db, card)
    require_workspace_role(db, board.workspace_id, user, WorkspaceRole.MEMBER)
    attachment = await attachment_service.save_attachment(db, card_id, user.id, file)
    log_activity(
        db,
        user.id,
        ActivityAction.CARD_UPDATED,
        card_id=card_id,
        board_id=board.id,
        workspace_id=board.workspace_id,
        meta={"card": card.title, "attachment": attachment.filename},
    )
    db.commit()
    return AttachmentOut.from_model(attachment)


@router.delete("/attachments/{attachment_id}", status_code=204)
def delete_attachment(attachment_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    attachment = db.get(Attachment, attachment_id)
    if not attachment:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Attachment not found")
    card = card_service.get_card_or_404(db, attachment.card_id)
    board = card_service.get_board_for_card(db, card)
    require_workspace_role(db, board.workspace_id, user, WorkspaceRole.MEMBER)
    attachment_service.delete_attachment(db, attachment_id)
    return None
