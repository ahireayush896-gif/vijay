from pydantic import BaseModel, Field, field_validator
from typing import Optional
from datetime import datetime


class TodoCreate(BaseModel):
    title: str = Field(..., min_length=1)
    description: Optional[str] = None
    priority: str = Field(default="medium")
    due_date: Optional[str] = None
    completed: bool = False

    @field_validator("title")
    @classmethod
    def title_must_not_be_empty(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("Title must not be empty or whitespace only")
        return v.strip()

    @field_validator("priority")
    @classmethod
    def validate_priority(cls, v: str) -> str:
        if v and v.lower() not in ("low", "medium", "high"):
            raise ValueError("Priority must be low, medium, or high")
        return v.lower() if v else "medium"


class TodoUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    priority: Optional[str] = None
    due_date: Optional[str] = None
    completed: Optional[bool] = None

    @field_validator("title")
    @classmethod
    def title_must_not_be_empty(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            if not v or not v.strip():
                raise ValueError("Title must not be empty or whitespace only")
            return v.strip()
        return v

    @field_validator("priority")
    @classmethod
    def validate_priority(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            if v.lower() not in ("low", "medium", "high"):
                raise ValueError("Priority must be low, medium, or high")
            return v.lower()
        return v


class TodoResponse(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    priority: str
    due_date: Optional[str] = None
    completed: bool
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True
