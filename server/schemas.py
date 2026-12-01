from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field, validator


class TodoBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    priority: str = Field(default="medium", pattern="^(low|medium|high)$")
    due_date: Optional[datetime] = None
    completed: bool = False

    @validator("priority", pre=True, always=True)
    def validate_priority(cls, v):
        if not v:
            return "medium"
        v_lower = str(v).lower()
        if v_lower not in ("low", "medium", "high"):
            raise ValueError("Priority must be low, medium, or high")
        return v_lower


class TodoCreate(TodoBase):
    pass


class TodoUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    priority: Optional[str] = None
    due_date: Optional[datetime] = None
    completed: Optional[bool] = None

    @validator("priority", pre=True, always=True)
    def validate_priority(cls, v):
        if v is None:
            return v
        v_lower = str(v).lower()
        if v_lower not in ("low", "medium", "high"):
            raise ValueError("Priority must be low, medium, or high")
        return v_lower


class TodoResponse(TodoBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        orm_mode = True
