from datetime import datetime
from typing import List
from pydantic import BaseModel, ConfigDict, field_validator


class Note(BaseModel):
    model_config = ConfigDict(extra="forbid")
    id: int
    user_id: str
    content: str
    created_at: datetime


class NoteCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    content: str

    @field_validator("content")
    @classmethod
    def content_not_blank(cls, value: str) -> str:
        stripped = value.strip()
        if not stripped:
            raise ValueError("Note content must not be blank")
        return stripped
