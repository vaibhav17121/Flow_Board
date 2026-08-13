from __future__ import annotations

from sqlalchemy import ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base
from app.models.mixins import TimestampMixin, UUIDPKMixin


class Label(UUIDPKMixin, TimestampMixin, Base):
    __tablename__ = "labels"

    board_id: Mapped[str] = mapped_column(ForeignKey("boards.id", ondelete="CASCADE"), index=True)
    name: Mapped[str] = mapped_column(String(60), nullable=False)
    color: Mapped[str] = mapped_column(String(20), nullable=False)

    board: Mapped["Board"] = relationship("Board", back_populates="labels")
    card_links: Mapped[list["CardLabel"]] = relationship(
        "CardLabel", back_populates="label", cascade="all, delete-orphan"
    )
