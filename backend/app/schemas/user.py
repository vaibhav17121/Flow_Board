from datetime import datetime

from pydantic import BaseModel, ConfigDict, computed_field


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    email: str
    avatar_color: str
    avatar_url: str | None = None
    created_at: datetime

    @computed_field
    @property
    def initials(self) -> str:
        parts = self.name.strip().split()
        if not parts:
            return "?"
        if len(parts) == 1:
            return parts[0][:2].upper()
        return (parts[0][0] + parts[-1][0]).upper()
