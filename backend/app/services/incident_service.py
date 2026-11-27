from datetime import datetime, timezone
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Incident
from app.schemas import IncidentCreate


def create_incident(
    db: Session,
    incident_data: IncidentCreate,
) -> Incident:
    """Create and persist a network incident."""

    incident = Incident(**incident_data.model_dump())

    db.add(incident)
    db.commit()
    db.refresh(incident)

    return incident


def get_incident(db: Session, incident_id: UUID) -> Incident | None:
    """Retrieve an incident by its UUID."""

    return db.get(Incident, incident_id)


def get_incidents(
    db: Session,
    skip: int = 0,
    limit: int = 20,
    priority: str | None = None,
    status: str | None = None,
    device_id: UUID | None = None,
    search: str | None = None,
) -> tuple[list[Incident], int]:
    """Retrieve incidents with filtering and pagination."""

    filters = []

    if priority:
        filters.append(Incident.priority == priority)

    if status:
        filters.append(Incident.status == status)

    if device_id:
        filters.append(Incident.device_id == device_id)

    if search:
        search_term = f"%{search.strip()}%"
        filters.append(
            Incident.title.ilike(search_term)
            | Incident.description.ilike(search_term)
        )

    total = db.scalar(
        select(func.count())
        .select_from(Incident)
        .where(*filters)
    ) or 0

    statement = (
        select(Incident)
        .where(*filters)
        .order_by(Incident.created_at.desc())
        .offset(skip)
        .limit(limit)
    )

    incidents = list(db.scalars(statement).all())

    return incidents, total


def update_incident(
    db: Session,
    incident: Incident,
    update_data: dict,
) -> Incident:
    """Update incident details and lifecycle timestamps."""

    now = datetime.now(timezone.utc)

    for field, value in update_data.items():
        setattr(incident, field, value)

    if "status" in update_data:
        if update_data["status"] == "resolved":
            incident.resolved_at = now
        elif update_data["status"] in ("open", "investigating"):
            incident.resolved_at = None

    incident.updated_at = now

    db.commit()
    db.refresh(incident)

    return incident


def delete_incident(db: Session, incident: Incident) -> None:
    """Delete an incident."""

    db.delete(incident)
    db.commit()
