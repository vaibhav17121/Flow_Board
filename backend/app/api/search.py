from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.auth.deps import get_current_user
from app.database import get_db
from app.models import User
from app.schemas.search import SearchResults
from app.services import search_service

router = APIRouter(tags=["search"])


@router.get("/search", response_model=SearchResults)
def global_search(
    q: str = Query(default="", min_length=0),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return search_service.search(db, user.id, q)
