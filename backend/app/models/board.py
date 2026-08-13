from __future__ import annotations

from sqlalchemy import Boolean, ForeignKey, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base
from app.models.mixins import SoftDeleteMixin, TimestampMixin, UUIDPKMixin


class Board(UUIDPKMixin, TimestampMixin, SoftDeleteMixin, Base):
    __tablename__ = "boards"

    workspace_id: Mapped[str] = mapped_column(ForeignKey("workspaces.id", ondelete="CASCADE"), index=True)
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    background: Mapped[str] = mapped_column(String(60), default="gradient-violet", nullable=False)
    is_archived: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_by: Mapped[str] = mapped_column(ForeignKey("users.id"), nullable=False)

    workspace: Mapped["Workspace"] = relationship("Workspace", back_populates="boards")
    lists: Mapped[list["BoardList"]] = relationship(
        "BoardList", back_populates="board", cascade="all, delete-orphan", order_by="BoardList.position"
    )
    members: Mapped[list["BoardMember"]] = relationship(
        "BoardMember", back_populates="board", cascade="all, delete-orphan"
    )
    labels: Mapped[list["Label"]] = relationship("Label", back_populates="board", cascade="all, delete-orphan")
    stars: Mapped[list["BoardStar"]] = relationship("BoardStar", back_populates="board", cascade="all, delete-orphan")


class BoardMember(UUIDPKMixin, TimestampMixin, Base):
    __tablename__ = "board_members"
    __table_args__ = (UniqueConstraint("board_id", "user_id", name="uq_board_user"),)

    board_id: Mapped[str] = mapped_column(ForeignKey("boards.id", ondelete="CASCADE"), index=True)
    user_id: Mapped[str] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)

    board: Mapped["Board"] = relationship("Board", back_populates="members")
    user: Mapped["User"] = relationship("User")


class BoardStar(UUIDPKMixin, TimestampMixin, Base):
    __tablename__ = "board_stars"
    __table_args__ = (UniqueConstraint("board_id", "user_id", name="uq_star_board_user"),)

    board_id: Mapped[str] = mapped_column(ForeignKey("boards.id", ondelete="CASCADE"), index=True)
    user_id: Mapped[str] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)

    board: Mapped["Board"] = relationship("Board", back_populates="stars")
