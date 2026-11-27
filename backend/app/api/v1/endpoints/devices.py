
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas import DeviceCreate, DeviceResponse, DeviceUpdate
from app.services.device_service import (
    create_device,
    delete_device,
    get_device,
    get_devices,
    update_device,
)


router = APIRouter(
    prefix="/devices",
    tags=["Device Management"],
)


@router.post(
    "",
    response_model=DeviceResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_device_endpoint(
    device_data: DeviceCreate,
    db: Session = Depends(get_db),
):
    """Register a new network device."""

    try:
        return create_device(db, device_data)
    except IntegrityError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A device with this name or IP address already exists.",
        )


@router.get("", response_model=list[DeviceResponse])
def list_devices_endpoint(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    device_status: str | None = Query(default=None, alias="status"),
    device_type: str | None = Query(default=None),
    search: str | None = Query(default=None, max_length=100),
    db: Session = Depends(get_db),
):
    """List network devices with filtering and pagination."""

    devices, total = get_devices(
        db=db,
        skip=skip,
        limit=limit,
        status=device_status,
        device_type=device_type,
        search=search,
    )

    return devices


@router.get("/{device_id}", response_model=DeviceResponse)
def get_device_endpoint(
    device_id: UUID,
    db: Session = Depends(get_db),
):
    """Retrieve a network device by ID."""

    device = get_device(db, device_id)

    if device is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Device not found.",
        )

    return device


@router.put("/{device_id}", response_model=DeviceResponse)
def update_device_endpoint(
    device_id: UUID,
    device_data: DeviceUpdate,
    db: Session = Depends(get_db),
):
    """Update an existing network device."""

    device = get_device(db, device_id)

    if device is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Device not found.",
        )

    try:
        return update_device(db, device, device_data)
    except IntegrityError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A device with this name or IP address already exists.",
        )


@router.delete(
    "/{device_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_device_endpoint(
    device_id: UUID,
    db: Session = Depends(get_db),
):
    """Delete a network device."""

    device = get_device(db, device_id)

    if device is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Device not found.",
        )

    delete_device(db, device)

    return None
