import secrets
from datetime import datetime, timedelta, timezone

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.auth.security import create_access_token, create_refresh_token, decode_token, hash_password, verify_password
from app.models import PasswordResetToken, User

AVATAR_COLORS = ["violet", "sky", "emerald", "amber", "rose", "indigo", "teal", "fuchsia"]


def _pick_avatar_color(seed: str) -> str:
    return AVATAR_COLORS[sum(ord(c) for c in seed) % len(AVATAR_COLORS)]


def register_user(db: Session, name: str, email: str, password: str) -> User:
    email_norm = email.strip().lower()
    existing = db.query(User).filter(User.email == email_norm).first()
    if existing:
        raise HTTPException(status.HTTP_409_CONFLICT, "An account with this email already exists")

    user = User(
        name=name.strip(),
        email=email_norm,
        password_hash=hash_password(password),
        avatar_color=_pick_avatar_color(email_norm),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def authenticate_user(db: Session, email: str, password: str) -> User:
    user = db.query(User).filter(User.email == email.strip().lower()).first()
    if not user or not verify_password(password, user.password_hash):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid email or password")
    return user


def issue_token_pair(user: User) -> tuple[str, str]:
    return create_access_token(user.id), create_refresh_token(user.id)


def refresh_access_token(db: Session, refresh_token: str) -> tuple[str, User]:
    user_id = decode_token(refresh_token, "refresh")
    if not user_id:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid or expired refresh token")
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid or expired refresh token")
    return create_access_token(user.id), user


def create_password_reset_token(db: Session, email: str) -> tuple[User | None, str | None]:
    user = db.query(User).filter(User.email == email.strip().lower()).first()
    if not user:
        # Do not reveal whether the email exists.
        return None, None
    token = secrets.token_urlsafe(32)
    reset = PasswordResetToken(
        user_id=user.id,
        token=token,
        expires_at=datetime.now(timezone.utc) + timedelta(hours=1),
    )
    db.add(reset)
    db.commit()
    return user, token


def reset_password(db: Session, token: str, new_password: str) -> None:
    reset = db.query(PasswordResetToken).filter(PasswordResetToken.token == token).first()
    if not reset or reset.used_at is not None or reset.expires_at < datetime.now(timezone.utc):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "This reset link is invalid or has expired")
    user = db.get(User, reset.user_id)
    if not user:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "This reset link is invalid or has expired")
    user.password_hash = hash_password(new_password)
    reset.used_at = datetime.now(timezone.utc)
    db.commit()
