from app.models.ticket import TicketStatus
from tests.factories import create_ticket


def test_list_tickets_returns_all_tickets(client, db_session):
    create_ticket(db_session, title="One", status=TicketStatus.OPEN)
    create_ticket(db_session, title="Two", status=TicketStatus.RESOLVED)

    response = client.get("/api/tickets")

    assert response.status_code == 200
    data = response.json()
    assert len(data) == 2
    titles = {item["title"] for item in data}
    assert titles == {"One", "Two"}


def test_list_tickets_filters_by_status(client, db_session):
    create_ticket(db_session, title="Open ticket", status=TicketStatus.OPEN)
    create_ticket(db_session, title="In progress", status=TicketStatus.IN_PROGRESS)
    create_ticket(db_session, title="Resolved", status=TicketStatus.RESOLVED)

    response = client.get("/api/tickets", params={"status": "in_progress"})

    assert response.status_code == 200
    data = response.json()
    assert len(data) == 1
    assert data[0]["title"] == "In progress"
    assert data[0]["status"] == "in_progress"


def test_get_ticket_returns_single_ticket(client, db_session):
    ticket = create_ticket(db_session, title="Detail", description="Full body here.")

    response = client.get(f"/api/tickets/{ticket.id}")

    assert response.status_code == 200
    data = response.json()
    assert data["id"] == ticket.id
    assert data["title"] == "Detail"
    assert data["description"] == "Full body here."
    assert "createdAt" in data


def test_get_ticket_returns_404_when_missing(client):
    response = client.get("/api/tickets/9999")
    assert response.status_code == 404


def test_get_ticket_summary_returns_404_for_missing_ticket(client):
    response = client.get("/api/tickets/9999/summary")
    assert response.status_code == 404
