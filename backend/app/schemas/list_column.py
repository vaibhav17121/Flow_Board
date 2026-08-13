from pydantic import BaseModel, Field

from app.schemas.card import CardOut


class ListCreate(BaseModel):
    board_id: str
    name: str = Field(min_length=1, max_length=120)


class ListUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    is_archived: bool | None = None
    is_done_list: bool | None = None


class ListReorderRequest(BaseModel):
    position: float


class ListOut(BaseModel):
    id: str
    board_id: str
    name: str
    position: float
    is_archived: bool
    is_done_list: bool
    cards: list[CardOut]

    @classmethod
    def from_model(cls, board_list) -> "ListOut":
        return cls(
            id=board_list.id,
            board_id=board_list.board_id,
            name=board_list.name,
            position=board_list.position,
            is_archived=board_list.is_archived,
            is_done_list=board_list.is_done_list,
            cards=[CardOut.from_model(c) for c in board_list.cards if not c.is_archived and not c.deleted_at],
        )
