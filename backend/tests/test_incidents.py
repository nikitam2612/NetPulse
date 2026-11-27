def test_create_incident(client):
    response = client.post(
        "/api/v1/incidents",
        json={
            "title": "Network Connectivity Failure",
            "description": "Router is unreachable",
            "priority": "critical",
            "assigned_to": "Network Admin",
            "source": "monitoring",
        },
    )

    assert response.status_code == 201

    data = response.json()
    assert data["title"] == "Network Connectivity Failure"
    assert data["priority"] == "critical"
    assert data["status"] == "open"
    assert "id" in data


def test_list_incidents(client):
    client.post(
        "/api/v1/incidents",
        json={"title": "Router Offline", "priority": "high"},
    )

    response = client.get("/api/v1/incidents")

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["title"] == "Router Offline"


def test_filter_incidents_by_priority(client):
    client.post(
        "/api/v1/incidents",
        json={"title": "Critical Issue", "priority": "critical"},
    )
    client.post(
        "/api/v1/incidents",
        json={"title": "Minor Issue", "priority": "low"},
    )

    response = client.get("/api/v1/incidents", params={"priority": "critical"})

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["priority"] == "critical"


def test_get_incident_by_id(client):
    created = client.post(
        "/api/v1/incidents",
        json={"title": "Device Unreachable"},
    ).json()

    response = client.get(f"/api/v1/incidents/{created['id']}")

    assert response.status_code == 200
    assert response.json()["id"] == created["id"]


def test_update_incident_status(client):
    created = client.post(
        "/api/v1/incidents",
        json={"title": "Packet Loss Detected"},
    ).json()

    response = client.patch(
        f"/api/v1/incidents/{created['id']}",
        json={"status": "investigating"},
    )

    assert response.status_code == 200
    assert response.json()["status"] == "investigating"


def test_resolve_incident(client):
    created = client.post(
        "/api/v1/incidents",
        json={"title": "Network Outage"},
    ).json()

    response = client.patch(
        f"/api/v1/incidents/{created['id']}",
        json={"status": "resolved"},
    )

    assert response.status_code == 200
    assert response.json()["status"] == "resolved"
    assert response.json()["resolved_at"] is not None


def test_delete_incident(client):
    created = client.post(
        "/api/v1/incidents",
        json={"title": "Temporary Network Issue"},
    ).json()

    response = client.delete(f"/api/v1/incidents/{created['id']}")

    assert response.status_code == 204

    get_response = client.get(f"/api/v1/incidents/{created['id']}")
    assert get_response.status_code == 404


def test_get_nonexistent_incident(client):
    response = client.get(
        "/api/v1/incidents/00000000-0000-0000-0000-000000000001"
    )

    assert response.status_code == 404


def test_reject_invalid_priority(client):
    response = client.post(
        "/api/v1/incidents",
        json={"title": "Invalid Priority Test", "priority": "urgent"},
    )

    assert response.status_code == 422


def test_reject_empty_incident_title(client):
    response = client.post(
        "/api/v1/incidents",
        json={"title": ""},
    )

    assert response.status_code == 422
