
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models import Device
from app.schemas import (
    DeviceMonitoringResponse,
    MonitoringMetricResponse,
)
from app.services.monitoring_service import (
    generate_all_metrics,
    get_device_metric_history,
    get_latest_metrics,
)


router = APIRouter(
    prefix="/monitoring",
    tags=["Network Monitoring"],
)


@router.post("/generate")
def generate_metrics(db: Session = Depends(get_db)):
    """Generate simulated telemetry for all registered devices."""

    metrics = generate_all_metrics(db)

    return {
        "message": "Simulated monitoring metrics generated successfully",
        "generated_count": len(metrics),
        "telemetry_source": "simulated",
    }


@router.get(
    "/latest",
    response_model=list[DeviceMonitoringResponse],
)
def latest_metrics(db: Session = Depends(get_db)):
    """Get the latest monitoring metrics for every device."""

    results = get_latest_metrics(db)
    response = []

    for item in results:
        device = item["device"]
        metric = item["metric"]

        response.append(
            DeviceMonitoringResponse(
                device_id=device.id,
                device_name=device.name,
                ip_address=device.ip_address,
                device_type=device.device_type,
                status=device.status,
                cpu_usage=metric.cpu_usage if metric else 0.0,
                memory_usage=metric.memory_usage if metric else 0.0,
                bandwidth_in=metric.bandwidth_in if metric else 0.0,
                bandwidth_out=metric.bandwidth_out if metric else 0.0,
                latency=metric.latency if metric else 0.0,
                packet_loss=metric.packet_loss if metric else 0.0,
                recorded_at=metric.recorded_at if metric else None,
            )
        )

    return response


@router.get(
    "/devices/{device_id}/history",
    response_model=list[MonitoringMetricResponse],
)
def device_metric_history(
    device_id: UUID,
    hours: int = Query(default=24, ge=1, le=168),
    db: Session = Depends(get_db),
):
    """Get historical monitoring metrics for a device."""

    device = db.get(Device, device_id)

    if device is None:
        raise HTTPException(
            status_code=404,
            detail="Device not found",
        )

    return get_device_metric_history(
        db=db,
        device_id=device_id,
        hours=hours,
    )
