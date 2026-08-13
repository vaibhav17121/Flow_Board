from __future__ import annotations

from sqlalchemy import Boolean, Float, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base
from app.models.mixins import SoftDeleteMixin, TimestampMixin, UUIDPKMixin


class BoardList(UUIDPKMixin, TimestampMixin, SoftDeleteMixin, Base):
    """A Kanban column (named BoardList to avoid clashing with builtin `list`)."""

    __tablename__ = "lists"

    board_id: Mapped[str] = mapped_column(ForeignKey("boards.id", ondelete="CASCADE"), index=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    position: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    is_archived: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_done_list: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    board: Mapped["Board"] = relationship("Board", back_populates="lists")
    cards: Mapped[list["Card"]] = relationship(
        "Card", back_populates="board_list", cascade="all, delete-orphan", order_by="Card.position"
    )
