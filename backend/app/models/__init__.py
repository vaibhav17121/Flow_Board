"""Import every model so SQLAlchemy's declarative registry can resolve forward references
(string relationship targets) and so `Base.metadata.create_all` sees every table."""

from app.models.user import User
from app.models.auth_tokens import PasswordResetToken
from app.models.workspace import Workspace, WorkspaceMember
from app.models.board import Board, BoardMember, BoardStar
from app.models.list_column import BoardList
from app.models.label import Label
from app.models.card import Card, CardMember, CardLabel
from app.models.checklist import Checklist, ChecklistItem
from app.models.comment import Comment
from app.models.attachment import Attachment
from app.models.notification import Notification
from app.models.activity import Activity

__all__ = [
    "User",
    "PasswordResetToken",
    "Workspace",
    "WorkspaceMember",
    "Board",
    "BoardMember",
    "BoardStar",
    "BoardList",
    "Label",
    "Card",
    "CardMember",
    "CardLabel",
    "Checklist",
    "ChecklistItem",
    "Comment",
    "Attachment",
    "Notification",
    "Activity",
]
