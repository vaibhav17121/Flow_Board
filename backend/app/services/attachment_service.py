import re
import uuid
from pathlib import Path

from fastapi import HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.config import get_settings
from app.models import Attachment

settings = get_settings()

ALLOWED_MIMETYPES = {
    "image/png",
    "image/jpeg",
    "image/gif",
    "image/webp",
    "image/svg+xml",
    "application/pdf",
    "text/plain",
    "text/csv",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/zip",
    "application/json",
}


def _safe_filename(filename: str) -> str:
    name = Path(filename).name
    return re.sub(r"[^A-Za-z0-9_.-]", "_", name)[:200] or "file"


async def save_attachment(db: Session, card_id: str, user_id: str, file: UploadFile) -> Attachment:
    if file.content_type not in ALLOWED_MIMETYPES:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, f"File type '{file.content_type}' is not allowed")

    contents = await file.read()
    max_bytes = settings.max_upload_mb * 1024 * 1024
    if len(contents) > max_bytes:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, f"File exceeds the {settings.max_upload_mb}MB limit")

    card_dir = Path(settings.upload_dir) / "cards" / card_id
    card_dir.mkdir(parents=True, exist_ok=True)

    safe_name = _safe_filename(file.filename or "file")
    stored_name = f"{uuid.uuid4().hex}_{safe_name}"
    stored_path = card_dir / stored_name
    stored_path.write_bytes(contents)

    attachment = Attachment(
        card_id=card_id,
        user_id=user_id,
        filename=safe_name,
        stored_path=f"cards/{card_id}/{stored_name}",
        filesize=len(contents),
        mimetype=file.content_type or "application/octet-stream",
    )
    db.add(attachment)
    db.commit()
    db.refresh(attachment)
    return attachment


def delete_attachment(db: Session, attachment_id: str) -> None:
    attachment = db.get(Attachment, attachment_id)
    if not attachment:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Attachment not found")
    file_path = Path(settings.upload_dir) / attachment.stored_path
    db.delete(attachment)
    db.commit()
    if file_path.exists():
        file_path.unlink(missing_ok=True)
