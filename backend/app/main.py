from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

from app.api.analytics import router as analytics_router
from app.api.attachments import router as attachments_router
from app.api.auth import limiter
from app.api.auth import router as auth_router
from app.api.boards import router as boards_router
from app.api.cards import router as cards_router
from app.api.checklists import router as checklists_router
from app.api.comments import router as comments_router
from app.api.labels import router as labels_router
from app.api.lists import router as lists_router
from app.api.notifications import router as notifications_router
from app.api.search import router as search_router
from app.api.workspaces import router as workspaces_router
from app.config import get_settings

settings = get_settings()

app = FastAPI(title="Flowboard API", version="0.1.0")

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

upload_dir = Path(settings.upload_dir)
upload_dir.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(upload_dir)), name="uploads")

app.include_router(auth_router)
app.include_router(workspaces_router)
app.include_router(analytics_router)
app.include_router(boards_router)
app.include_router(lists_router)
app.include_router(cards_router)
app.include_router(labels_router)
app.include_router(checklists_router)
app.include_router(comments_router)
app.include_router(attachments_router)
app.include_router(notifications_router)
app.include_router(search_router)


@app.get("/health")
def health():
    return {"status": "ok"}
