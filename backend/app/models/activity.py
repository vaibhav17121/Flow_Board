from __future__ import annotations

from sqlalchemy import Enum, ForeignKey, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base
from app.models.enums import ActivityAction
from app.models.mixins import TimestampMixin, UUIDPKMixin


class Activity(UUIDPKMixin, TimestampMixin, Base):
    """Audit trail entry. `meta` stores small JSON-encoded context, e.g. from/to list names."""

    __tablename__ = "activities"

    card_id: Mapped[str | None] = mapped_column(ForeignKey("cards.id", ondelete="CASCADE"), nullable=True, index=True)
    board_id: Mapped[str | None] = mapped_column(
        ForeignKey("boards.id", ondelete="CASCADE"), nullable=True, index=True
    )
    workspace_id: Mapped[str | None] = mapped_column(
        ForeignKey("workspaces.id", ondelete="CASCADE"), nullable=True, index=True
    )
    user_id: Mapped[str] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    action: Mapped[ActivityAction] = mapped_column(Enum(ActivityAction), nullable=False)
    meta: Mapped[str | None] = mapped_column(Text, nullable=True)

    user: Mapped["User"] = relationship("User")