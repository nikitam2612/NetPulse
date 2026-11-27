
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class MonitoringMetricResponse(BaseModel):
    id: UUID
    device_id: UUID
    cpu_usage: float
    memory_usage: float
    bandwidth_in: float
    bandwidth_out: float
    latency: float
    packet_loss: float
    recorded_at: datetime

    model_config = ConfigDict(from_attributes=True)


class DeviceMonitoringResponse(BaseModel):
    device_id: UUID
    device_name: str
    ip_address: str
    device_type: str
    status: str

    cpu_usage: float
    memory_usage: float
    bandwidth_in: float
    bandwidth_out: float
    latency: float
    packet_loss: float

    recorded_at: datetime | None = None
