from pydantic import BaseModel


class BoardResult(BaseModel):
    id: str
    name: str
    workspace_id: str
    workspace_name: str


class CardResult(BaseModel):
    id: str
    title: str
    board_id: str
    board_name: str
    list_name: str


class MemberResult(BaseModel):
    id: str
    name: str
    email: str
    avatar_color: str


class CommentResult(BaseModel):
    id: str
    body: str
    card_id: str
    card_title: str
    board_id: str
    author_name: str


class SearchResults(BaseModel):
    boards: list[BoardResult]
    cards: list[CardResult]
    members: list[MemberResult]
    comments: list[CommentResult]
