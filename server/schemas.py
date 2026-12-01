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