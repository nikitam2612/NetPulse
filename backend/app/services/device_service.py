
from datetime import datetime, timezone
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models import Device
from app.schemas import DeviceCreate, DeviceUpdate


def create_device(db: Session, device_data: DeviceCreate) -> Device:
    """Create and persist a network device."""

    device = Device(**device_data.model_dump())

    db.add(device)

    try:
        db.commit()
        db.refresh(device)
    except IntegrityError:
        db.rollback()
        raise

    return device


def get_device(db: Session, device_id: UUID) -> Device | None:
    """Retrieve a device by its UUID."""

    return db.get(Device, device_id)


def get_devices(
    db: Session,
    skip: int = 0,
    limit: int = 20,
    status: str | None = None,
    device_type: str | None = None,
    search: str | None = None,
) -> tuple[list[Device], int]:
    """Retrieve devices with filtering and pagination."""

    filters = []

    if status:
        filters.append(Device.status == status)

    if device_type:
        filters.append(Device.device_type == device_type)

    if search:
        search_term = f"%{search.strip()}%"
        filters.append(
            Device.name.ilike(search_term)
            | Device.ip_address.ilike(search_term)
        )

    total = db.scalar(
        select(func.count())
        .select_from(Device)
        .where(*filters)
    ) or 0

    statement = (
        select(Device)
        .where(*filters)
        .order_by(Device.created_at.desc())
        .offset(skip)
        .limit(limit)
    )

    devices = list(db.scalars(statement).all())

    return devices, total


def update_device(
    db: Session,
    device: Device,
    device_data: DeviceUpdate,
) -> Device:
    """Update an existing device."""

    update_data = device_data.model_dump(
        exclude_unset=True,
        exclude_none=True,
    )

    for field, value in update_data.items():
        setattr(device, field, value)

    device.updated_at = datetime.now(timezone.utc)

    try:
        db.commit()
        db.refresh(device)
    except IntegrityError:
        db.rollback()
        raise

    return device


def delete_device(db: Session, device: Device) -> None:
    """Delete a device."""

    db.delete(device)
    db.commit()
