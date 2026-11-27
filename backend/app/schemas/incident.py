import uuid
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


IncidentPriority = Literal["low", "medium", "high", "critical"]
IncidentStatus = Literal["open", "investigating", "resolved", "closed"]


class IncidentCreate(BaseModel):
    device_id: uuid.UUID | None = None
    alert_id: uuid.UUID | None = None
    title: str = Field(min_length=3, max_length=200)
    description: str | None = None
    priority: IncidentPriority = "medium"
    assigned_to: str | None = Field(default=None, max_length=100)
    source: str = Field(default="system", max_length=100)


class IncidentUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=3, max_length=200)
    description: str | None = None
    priority: IncidentPriority | None = None
    status: IncidentStatus | None = None
    assigned_to: str | None = Field(default=None, max_length=100)


class IncidentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    device_id: uuid.UUID | None
    alert_id: uuid.UUID | None
    title: str
    description: str | None
    priority: IncidentPriority
    status: IncidentStatus
    assigned_to: str | None
    source: str
    created_at: datetime
    updated_at: datetime
    resolved_at: datetime | None
