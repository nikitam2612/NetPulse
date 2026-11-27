
from datetime import datetime, timezone
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Alert
from app.schemas import AlertCreate


def create_alert(db: Session, alert_data: AlertCreate) -> Alert:
    """Create and persist a network alert."""

    alert = Alert(**alert_data.model_dump())

    db.add(alert)
    db.commit()
    db.refresh(alert)

    return alert


def get_alert(db: Session, alert_id: UUID) -> Alert | None:
    """Retrieve an alert by its UUID."""

    return db.get(Alert, alert_id)


def get_alerts(
    db: Session,
    skip: int = 0,
    limit: int = 20,
    severity: str | None = None,
    status: str | None = None,
    device_id: UUID | None = None,
    search: str | None = None,
) -> tuple[list[Alert], int]:
    """Retrieve alerts with filtering and pagination."""

    filters = []

    if severity:
        filters.append(Alert.severity == severity)

    if status:
        filters.append(Alert.status == status)

    if device_id:
        filters.append(Alert.device_id == device_id)

    if search:
        search_term = f"%{search.strip()}%"
        filters.append(
            Alert.title.ilike(search_term)
            | Alert.description.ilike(search_term)
        )

    total = db.scalar(
        select(func.count())
        .select_from(Alert)
        .where(*filters)
    ) or 0

    statement = (
        select(Alert)
        .where(*filters)
        .order_by(Alert.created_at.desc())
        .offset(skip)
        .limit(limit)
    )

    alerts = list(db.scalars(statement).all())

    return alerts, total


def update_alert_status(
    db: Session,
    alert: Alert,
    status: str,
) -> Alert:
    """Update an alert's status and lifecycle timestamp."""

    now = datetime.now(timezone.utc)

    alert.status = status

    if status == "acknowledged":
        alert.acknowledged_at = now
        alert.resolved_at = None

    elif status == "resolved":
        if alert.acknowledged_at is None:
            alert.acknowledged_at = now

        alert.resolved_at = now

    elif status == "active":
        alert.acknowledged_at = None
        alert.resolved_at = None

    db.commit()
    db.refresh(alert)

    return alert


def delete_alert(db: Session, alert: Alert) -> None:
    """Delete an alert."""

    db.delete(alert)
    db.commit()
