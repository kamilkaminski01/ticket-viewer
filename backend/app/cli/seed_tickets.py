import typer

from app.database import SessionLocal
from app.models.ticket import Ticket, TicketStatus

SAMPLE_TICKETS = [
    {
        "title": "Login page returns 500 error after password reset",
        "description": (
            "Users who reset their password through the email link cannot log in "
            "afterwards. The login page returns a 500 error and the server logs "
            "show a NullReferenceException in the AuthController. This is "
            "blocking around 30 customers from accessing their accounts since "
            "this morning."
        ),
        "status": TicketStatus.OPEN,
    },
    {
        "title": "Invoice PDF is missing the VAT number",
        "description": (
            "The downloaded invoice PDF for orders placed after the latest "
            "deployment does not include the customer's VAT number, even when "
            "it is filled in on the billing profile. Accounting needs the VAT "
            "number on every invoice for tax reporting."
        ),
        "status": TicketStatus.IN_PROGRESS,
    },
    {
        "title": "Dashboard charts not loading on Safari 17",
        "description": (
            "On Safari 17 the analytics dashboard shows blank chart widgets "
            "and a console error 'ResizeObserver loop completed with "
            "undelivered notifications'. Chrome and Firefox render the charts "
            "correctly. Reproducible on macOS Sonoma."
        ),
        "status": TicketStatus.OPEN,
    },
    {
        "title": "Bulk import fails silently for files larger than 5MB",
        "description": (
            "When uploading a CSV with around 20k rows (about 7MB) the import "
            "job finishes with status 'success' but no records are actually "
            "created in the database. Smaller files import correctly. We "
            "suspect a request body size limit on the proxy."
        ),
        "status": TicketStatus.IN_PROGRESS,
    },
    {
        "title": "2FA SMS codes not delivered to UK numbers",
        "description": (
            "Several users with +44 phone numbers report that they never "
            "receive the 2FA SMS code during login. The Twilio dashboard shows "
            "the messages as 'undelivered' with error code 30007 (carrier "
            "filtering). Need to check the sender ID configuration for the UK "
            "route."
        ),
        "status": TicketStatus.OPEN,
    },
    {
        "title": "Search returns stale results for 30 seconds after edit",
        "description": (
            "After editing a product the search index does not refresh "
            "immediately. Customer support reports that for about 30 seconds "
            "the search keeps returning the old title and description. The "
            "Elasticsearch refresh interval should be reviewed."
        ),
        "status": TicketStatus.RESOLVED,
    },
    {
        "title": "Mobile app crashes when opening notifications screen",
        "description": (
            "iOS app version 4.2.1 crashes immediately when the user taps the "
            "bell icon. Crashlytics shows the issue is a force-unwrap of an "
            "optional notification type that does not exist in the latest API "
            "response. A hotfix is being prepared for release 4.2.2."
        ),
        "status": TicketStatus.IN_PROGRESS,
    },
    {
        "title": "Webhook deliveries failing with 504 from partner endpoint",
        "description": (
            "Order.created webhooks to the partner integration are failing "
            "with a 504 Gateway Timeout. Our request timeout is 5 seconds, the "
            "partner says their endpoint can take up to 12 seconds to respond. "
            "We should make the timeout configurable per integration."
        ),
        "status": TicketStatus.RESOLVED,
    },
]


def seed_tickets() -> None:
    """Insert sample tickets if the table is empty."""
    with SessionLocal() as session:
        existing = session.query(Ticket).count()
        if existing > 0:
            typer.echo(f"Skipping seed: {existing} tickets already in the database.")
            return

        session.add_all(Ticket(**data) for data in SAMPLE_TICKETS)
        session.commit()
        typer.echo(f"Seeded {len(SAMPLE_TICKETS)} sample tickets.")
