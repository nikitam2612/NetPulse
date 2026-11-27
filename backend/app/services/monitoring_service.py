
import random
from datetime import datetime, timedelta, timezone
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Device, MonitoringMetric


def generate_metric_values(device: Device) -> dict[str, float]:
    """Generate realistic demo telemetry based on device status."""

    if device.status == "offline":
        return {
            "cpu_usage": 0.0,
            "memory_usage": 0.0,
            "bandwidth_in": 0.0,
            "bandwidth_out": 0.0,
            "latency": 0.0,
            "packet_loss": 100.0,
        }

    if device.status == "maintenance":
        return {
            "cpu_usage": round(random.uniform(2, 10), 2),
            "memory_usage": round(random.uniform(5, 20), 2),
            "bandwidth_in": 0.0,
            "bandwidth_out": 0.0,
            "latency": round(random.uniform(1, 5), 2),
            "packet_loss": 0.0,
        }

    if device.status == "warning":
        return {
            "cpu_usage": round(random.uniform(75, 95), 2),
            "memory_usage": round(random.uniform(75, 95), 2),
            "bandwidth_in": round(random.uniform(400, 850), 2),
            "bandwidth_out": round(random.uniform(300, 700), 2),
            "latency": round(random.uniform(80, 180), 2),
            "packet_loss": round(random.uniform(1, 5), 2),
        }

    return {
        "cpu_usage": round(random.uniform(15, 70), 2),
        "memory_usage": round(random.uniform(25, 75), 2),
        "bandwidth_in": round(random.uniform(50, 500), 2),
        "bandwidth_out": round(random.uniform(30, 400), 2),
        "latency": round(random.uniform(5, 45), 2),
        "packet_loss": round(random.uniform(0, 0.5), 2),
    }


def generate_device_metrics(
    db: Session,
    device: Device,
    recorded_at: datetime | None = None,
) -> MonitoringMetric:
    """Generate and save one telemetry reading for a device."""

    values = generate_metric_values(device)

    metric = MonitoringMetric(
        device_id=device.id,
        **values,
        recorded_at=recorded_at or datetime.now(timezone.utc),
    )

    db.add(metric)
    return metric


def generate_all_metrics(db: Session) -> list[MonitoringMetric]:
    """Generate one telemetry reading for every registered device."""

    devices = list(db.scalars(select(Device)).all())

    metrics = [
        generate_device_metrics(db, device)
        for device in devices
    ]

    db.commit()

    for metric in metrics:
        db.refresh(metric)

    return metrics


def get_latest_metrics(db: Session) -> list[dict]:
    """Retrieve the latest telemetry reading for each device."""

    devices = list(db.scalars(select(Device)).all())
    results = []

    for device in devices:
        metric = db.scalars(
            select(MonitoringMetric)
            .where(MonitoringMetric.device_id == device.id)
            .order_by(MonitoringMetric.recorded_at.desc())
            .limit(1)
        ).first()

        results.append({
            "device": device,
            "metric": metric,
        })

    return results


def get_device_metric_history(
    db: Session,
    device_id: UUID,
    hours: int = 24,
) -> list[MonitoringMetric]:
    """Retrieve telemetry history for a device."""

    start_time = datetime.now(timezone.utc) - timedelta(hours=hours)

    statement = (
        select(MonitoringMetric)
        .where(
            MonitoringMetric.device_id == device_id,
            MonitoringMetric.recorded_at >= start_time,
        )
        .order_by(MonitoringMetric.recorded_at.asc())
    )

    return list(db.scalars(statement).all())
