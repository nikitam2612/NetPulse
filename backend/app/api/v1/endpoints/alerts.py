
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas import AlertCreate, AlertResponse, AlertUpdate
from app.services.alert_service import (
    create_alert,
    delete_alert,
    get_alert,
    get_alerts,
    update_alert_status,
)


router = APIRouter(
    prefix="/alerts",
    tags=["Alert Management"],
)


@router.post(
    "",
    response_model=AlertResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_alert_endpoint(
    alert_data: AlertCreate,
    db: Session = Depends(get_db),
):
    """Create a new network alert."""

    try:
        return create_alert(db, alert_data)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid alert data or referenced device.",
        )


@router.get("", response_model=list[AlertResponse])
def list_alerts_endpoint(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    severity: str | None = Query(default=None),
    alert_status: str | None = Query(default=None, alias="status"),
    device_id: UUID | None = Query(default=None),
    search: str | None = Query(default=None, max_length=100),
    db: Session = Depends(get_db),
):
    """List alerts with filtering and pagination."""

    alerts, total = get_alerts(
        db=db,
        skip=skip,
        limit=limit,
        severity=severity,
        status=alert_status,
        device_id=device_id,
        search=search,
    )

    return alerts


@router.get("/{alert_id}", response_model=AlertResponse)
def get_alert_endpoint(
    alert_id: UUID,
    db: Session = Depends(get_db),
):
    """Retrieve an alert by ID."""

    alert = get_alert(db, alert_id)

    if alert is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Alert not found.",
        )

    return alert


@router.patch("/{alert_id}/status", response_model=AlertResponse)
def update_alert_endpoint(
    alert_id: UUID,
    alert_data: AlertUpdate,
    db: Session = Depends(get_db),
):
    """Update an alert's lifecycle status."""

    alert = get_alert(db, alert_id)

    if alert is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Alert not found.",
        )

    return update_alert_status(
        db=db,
        alert=alert,
        status=alert_data.status,
    )


@router.delete(
    "/{alert_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_alert_endpoint(
    alert_id: UUID,
    db: Session = Depends(get_db),
):
    """Delete an alert."""

    alert = get_alert(db, alert_id)

    if alert is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Alert not found.",
        )

    delete_alert(db, alert)

    return None
