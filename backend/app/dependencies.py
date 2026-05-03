from typing import Annotated

from fastapi import Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.ticket import Ticket
from app.services.llm import LLMService

DbSession = Annotated[Session, Depends(get_db)]


def get_llm_service(request: Request) -> LLMService:
    return request.app.state.llm


LLMServiceDep = Annotated[LLMService, Depends(get_llm_service)]


def get_ticket_or_404(ticket_id: int, db: DbSession) -> Ticket:
    ticket: Ticket | None = db.get(Ticket, ticket_id)
    if ticket is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found",
        )
    return ticket


TicketDep = Annotated[Ticket, Depends(get_ticket_or_404)]
