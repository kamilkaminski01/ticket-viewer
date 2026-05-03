from datetime import datetime

from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel

from app.models.ticket import TicketStatus


class CamelModel(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        from_attributes=True,
    )


class TicketSchema(CamelModel):
    id: int
    title: str
    description: str
    status: TicketStatus
    created_at: datetime
