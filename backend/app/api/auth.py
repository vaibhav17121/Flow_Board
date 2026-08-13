from fastapi import APIRouter, Depends
from slowapi import Limiter
from slowapi.util import get_remote_address
from sqlalchemy.orm import Session
from starlette.requests import Request

from app.auth.deps import get_current_user
from app.config import get_settings
from app.database import get_db
from app.models import User
from app.schemas.auth import (
    AccessTokenOnly,
    ForgotPasswordResponse,
    ForgotPasswordRequest,
    LoginRequest,
    RefreshRequest,
    RegisterRequest,
    ResetPasswordRequest,
    TokenPair,
)
from app.schemas.user import UserOut
from app.services import auth_service

settings = get_settings()
limiter = Limiter(key_func=get_remote_address)
router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=TokenPair, status_code=201)
@limiter.limit("10/minute")
def register(request: Request, payload: RegisterRequest, db: Session = Depends(get_db)):
    user = auth_service.register_user(db, payload.name, payload.email, payload.password)
    access, refresh = auth_service.issue_token_pair(user)
    return TokenPair(access_token=access, refresh_token=refresh, user=UserOut.model_validate(user))


@router.post("/login", response_model=TokenPair)
@limiter.limit("20/minute")
def login(request: Request, payload: LoginRequest, db: Session = Depends(get_db)):
    user = auth_service.authenticate_user(db, payload.email, payload.password)
    access, refresh = auth_service.issue_token_pair(user)
    return TokenPair(access_token=access, refresh_token=refresh, user=UserOut.model_validate(user))


@router.post("/refresh", response_model=AccessTokenOnly)
def refresh(payload: RefreshRequest, db: Session = Depends(get_db)):
    access, _user = auth_service.refresh_access_token(db, payload.refresh_token)
    return AccessTokenOnly(access_token=access)


@router.post("/logout", status_code=204)
def logout():
    # Stateless JWTs: logout is a client-side token discard. Present for API completeness.
    return None


@router.get("/me", response_model=UserOut)
def me(current_user: User = Depends(get_current_user)):
    return current_user


@router.post("/forgot-password", response_model=ForgotPasswordResponse)
@limiter.limit("5/minute")
def forgot_password(request: Request, payload: ForgotPasswordRequest, db: Session = Depends(get_db)):
    user, token = auth_service.create_password_reset_token(db, payload.email)
    if not token:
        return ForgotPasswordResponse(detail="If that email exists, a reset link has been created.")
    reset_url = f"{settings.frontend_url}/reset-password?token={token}"
    return ForgotPasswordResponse(
        detail="Dev mode: no email was sent. Use the link below to reset your password.",
        dev_reset_token=token,
        dev_reset_url=reset_url,
    )


@router.post("/reset-password", status_code=204)
@limiter.limit("10/minute")
def reset_password_route(request: Request, payload: ResetPasswordRequest, db: Session = Depends(get_db)):
    auth_service.reset_password(db, payload.token, payload.new_password)
    return None
