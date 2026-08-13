from __future__ import annotations

from datetime import datetime

from sqlalchemy import Boolean, DateTime, Enum, Float, ForeignKey, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base
from app.models.enums import Priority
from app.models.mixins import SoftDeleteMixin, TimestampMixin, UUIDPKMixin


class Card(UUIDPKMixin, TimestampMixin, SoftDeleteMixin, Base):
    __tablename__ = "cards"

    list_id: Mapped[str] = mapped_column(ForeignKey("lists.id", ondelete="CASCADE"), index=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    position: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    priority: Mapped[Priority] = mapped_column(Enum(Priority), default=Priority.MEDIUM, nullable=False)
    start_date: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    due_date: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    is_archived: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_by: Mapped[str] = mapped_column(ForeignKey("users.id"), nullable=False)

    board_list: Mapped["BoardList"] = relationship("BoardList", back_populates="cards")
    assignees: Mapped[list["CardMember"]] = relationship(
        "CardMember", back_populates="card", cascade="all, delete-orphan"
    )
    label_links: Mapped[list["CardLabel"]] = relationship(
        "CardLabel", back_populates="card", cascade="all, delete-orphan"
    )
    checklists: Mapped[list["Checklist"]] = relationship(
        "Checklist", back_populates="card", cascade="all, delete-orphan", order_by="Checklist.position"
    )
    comments: Mapped[list["Comment"]] = relationship(
        "Comment", back_populates="card", cascade="all, delete-orphan", order_by="Comment.created_at"
    )
    attachments: Mapped[list["Attachment"]] = relationship(
        "Attachment", back_populates="card", cascade="all, delete-orphan"
    )


class CardMember(UUIDPKMixin, TimestampMixin, Base):
    __tablename__ = "card_members"
    __table_args__ = (UniqueConstraint("card_id", "user_id", name="uq_card_user"),)

    card_id: Mapped[str] = mapped_column(ForeignKey("cards.id", ondelete="CASCADE"), index=True)
    user_id: Mapped[str] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)

    card: Mapped["Card"] = relationship("Card", back_populates="assignees")
    user: Mapped["User"] = relationship("User")


class CardLabel(Base):
    __tablename__ = "card_labels"

    card_id: Mapped[str] = mapped_column(ForeignKey("cards.id", ondelete="CASCADE"), primary_key=True)
    label_id: Mapped[str] = mapped_column(ForeignKey("labels.id", ondelete="CASCADE"), primary_key=True)

    card: Mapped["Card"] = relationship("Card", back_populates="label_links")
    label: Mapped["Label"] = relationship("Label", back_populates="card_links")
