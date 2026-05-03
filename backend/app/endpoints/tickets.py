import json
from collections.abc import AsyncIterator

from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from openai import OpenAIError
from sqlalchemy import select

from app.dependencies import DbSession, LLMServiceDep, TicketDep
from app.models.ticket import Ticket, TicketStatus
from app.schemas.ticket import TicketSchema

router = APIRouter(prefix="/tickets", tags=["tickets"])


@router.get("", response_model=list[TicketSchema])
def list_tickets(db: DbSession, status: TicketStatus | None = None) -> list[Ticket]:
    query = select(Ticket).order_by(Ticket.created_at.desc())
    if status is not None:
        query = query.where(Ticket.status == status)
    return list(db.scalars(query))


@router.get("/{ticket_id}", response_model=TicketSchema)
def get_ticket(ticket: TicketDep) -> Ticket:
    return ticket


@router.get("/{ticket_id}/summary")
async def stream_ticket_summary(
    ticket: TicketDep, llm: LLMServiceDep
) -> StreamingResponse:
    title = ticket.title
    description = ticket.description

    async def event_stream() -> AsyncIterator[str]:
        try:
            async for token in llm.stream_summary(title, description):
                yield _sse("token", {"text": token})
            yield _sse("done", {})
        except OpenAIError as exc:
            yield _sse("error", {"message": f"LLM error: {exc}"})
        except Exception as exc:
            yield _sse("error", {"message": f"Unexpected error: {exc}"})

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
            "Connection": "keep-alive",
        },
    )


def _sse(event: str, data: dict) -> str:
    return f"event: {event}\ndata: {json.dumps(data)}\n\n"
