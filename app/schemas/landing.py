"""Esquemas Pydantic para las secciones de la landing page."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict


class SectionBase(BaseModel):
    key_name: str
    title: str
    subtitle: str | None = None
    content: str | None = None
    image_url: str | None = None
    order: int = 0
    is_active: bool = True


class SectionCreate(SectionBase):
    pass


class SectionUpdate(BaseModel):
    title: str | None = None
    subtitle: str | None = None
    content: str | None = None
    image_url: str | None = None
    order: int | None = None
    is_active: bool | None = None


class SectionResponse(SectionBase):
    id: int
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
