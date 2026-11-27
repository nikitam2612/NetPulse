
from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


AlertSeverity = Literal[
    "critical",
    "warning",
    "info",
]

AlertStatus = Literal[
    "active",
    "acknowledged",
    "resolved",
]


class AlertCreate(BaseModel):
    device_id: UUID | None = None
    title: str = Field(min_length=2, max_length=200)
    description: str | None = None
    severity: AlertSeverity
    source: str = Field(default="system", min_length=1, max_length=100)


class AlertUpdate(BaseModel):
    status: AlertStatus


class AlertResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    device_id: UUID | None
    title: str
    description: str | None
    severity: AlertSeverity
    status: AlertStatus
    source: str
    created_at: datetime
    acknowledged_at: datetime | None
    resolved_at: datetime | None
