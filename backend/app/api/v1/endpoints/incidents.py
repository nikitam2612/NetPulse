from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas import IncidentCreate, IncidentResponse, IncidentUpdate
from app.services.incident_service import (
    create_incident,
    delete_incident,
    get_incident,
    get_incidents,
    update_incident,
)


router = APIRouter(
    prefix="/incidents",
    tags=["Incident Management"],
)


@router.post(
    "",
    response_model=IncidentResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_incident_endpoint(
    incident_data: IncidentCreate,
    db: Session = Depends(get_db),
):
    """Create a new network incident."""

    try:
        return create_incident(db, incident_data)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid incident data or referenced device/alert.",
        )


@router.get("", response_model=list[IncidentResponse])
def list_incidents_endpoint(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    priority: str | None = Query(default=None),
    incident_status: str | None = Query(default=None, alias="status"),
    device_id: UUID | None = Query(default=None),
    search: str | None = Query(default=None, max_length=100),
    db: Session = Depends(get_db),
):
    """List incidents with filtering and pagination."""

    incidents, total = get_incidents(
        db=db,
        skip=skip,
        limit=limit,
        priority=priority,
        status=incident_status,
        device_id=device_id,
        search=search,
    )

    return incidents


@router.get("/{incident_id}", response_model=IncidentResponse)
def get_incident_endpoint(
    incident_id: UUID,
    db: Session = Depends(get_db),
):
    """Retrieve an incident by ID."""

    incident = get_incident(db, incident_id)

    if incident is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Incident not found.",
        )

    return incident


@router.patch("/{incident_id}", response_model=IncidentResponse)
def update_incident_endpoint(
    incident_id: UUID,
    incident_data: IncidentUpdate,
    db: Session = Depends(get_db),
):
    """Update incident details or lifecycle status."""

    incident = get_incident(db, incident_id)

    if incident is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Incident not found.",
        )

    update_data = incident_data.model_dump(exclude_unset=True)

    if not update_data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No fields provided for update.",
        )

    try:
        return update_incident(db, incident, update_data)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid incident data.",
        )


@router.delete(
    "/{incident_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_incident_endpoint(
    incident_id: UUID,
    db: Session = Depends(get_db),
):
    """Delete an incident."""

    incident = get_incident(db, incident_id)

    if incident is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Incident not found.",
        )

    delete_incident(db, incident)

    return None
