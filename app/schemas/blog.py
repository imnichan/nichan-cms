"""Esquemas Pydantic para las entradas del blog."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class PostBase(BaseModel):
    title: str = Field(min_length=1)
    summary: str | None = None
    content: str = Field(min_length=1)
    author: str = "Admin"
    is_published: bool = True


class PostCreate(PostBase):
    slug: str | None = None


class PostUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1)
    summary: str | None = None
    content: str | None = Field(default=None, min_length=1)
    author: str | None = None
    is_published: bool | None = None


class PostResponse(PostBase):
    id: int
    slug: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
