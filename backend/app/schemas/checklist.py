from pydantic import BaseModel, ConfigDict, Field


class ChecklistCreate(BaseModel):
    title: str = Field(default="Checklist", max_length=160)


class ChecklistItemCreate(BaseModel):
    text: str = Field(min_length=1, max_length=500)


class ChecklistItemUpdate(BaseModel):
    text: str | None = Field(default=None, min_length=1, max_length=500)
    is_complete: bool | None = None


class ChecklistItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    checklist_id: str
    text: str
    is_complete: bool
    position: float


class ChecklistOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    card_id: str
    title: str
    position: float
    items: list[ChecklistItemOut]
