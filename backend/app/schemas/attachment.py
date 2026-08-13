from datetime import datetime

from pydantic import BaseModel

from app.schemas.user import UserOut


class AttachmentOut(BaseModel):
    id: str
    card_id: str
    user: UserOut
    filename: str
    url: str
    filesize: int
    mimetype: str
    created_at: datetime

    @classmethod
    def from_model(cls, attachment) -> "AttachmentOut":
        return cls(
            id=attachment.id,
            card_id=attachment.card_id,
            user=UserOut.model_validate(attachment.user),
            filename=attachment.filename,
            url=f"/uploads/{attachment.stored_path}",
            filesize=attachment.filesize,
            mimetype=attachment.mimetype,
            created_at=attachment.created_at,
        )
