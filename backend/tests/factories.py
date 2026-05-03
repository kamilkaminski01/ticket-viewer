from app.models.ticket import Ticket, TicketStatus


def create_ticket(
    db,
    title: str = "Test ticket",
    description: str = "Sample description for tests.",
    status: TicketStatus = TicketStatus.OPEN,
) -> Ticket:
    ticket = Ticket(title=title, description=description, status=status)
    db.add(ticket)
    db.commit()
    db.refresh(ticket)
    return ticket
