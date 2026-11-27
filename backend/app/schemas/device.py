
import ipaddress
from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator


DeviceType = Literal[
    "router",
    "switch",
    "firewall",
    "server",
    "access_point",
]

DeviceStatus = Literal[
    "online",
    "warning",
    "offline",
    "maintenance",
]


class DeviceCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    ip_address: str
    device_type: DeviceType
    vendor: str | None = Field(default=None, max_length=100)
    model: str | None = Field(default=None, max_length=100)
    location: str | None = Field(default=None, max_length=150)
    status: DeviceStatus = "online"
    description: str | None = Field(default=None, max_length=500)

    @field_validator("ip_address")
    @classmethod
    def validate_ip_address(cls, value: str) -> str:
        try:
            return str(ipaddress.ip_address(value))
        except ValueError:
            raise ValueError("Invalid IPv4 or IPv6 address")


class DeviceUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=100)
    ip_address: str | None = None
    device_type: DeviceType | None = None
    vendor: str | None = Field(default=None, max_length=100)
    model: str | None = Field(default=None, max_length=100)
    location: str | None = Field(default=None, max_length=150)
    status: DeviceStatus | None = None
    description: str | None = Field(default=None, max_length=500)

    @field_validator("ip_address")
    @classmethod
    def validate_ip_address(cls, value: str | None) -> str | None:
        if value is None:
            return None

        try:
            return str(ipaddress.ip_address(value))
        except ValueError:
            raise ValueError("Invalid IPv4 or IPv6 address")


class DeviceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    ip_address: str
    device_type: DeviceType
    vendor: str | None
    model: str | None
    location: str | None
    status: DeviceStatus
    description: str | None
    last_seen_at: datetime | None
    created_at: datetime
    updated_at: datetime
