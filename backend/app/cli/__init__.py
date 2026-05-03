import typer

from app.cli.seed_tickets import seed_tickets

cli = typer.Typer(no_args_is_help=True, help="Ticket Viewer command-line tools.")


@cli.callback()
def _entrypoint() -> None:
    """Ticket Viewer command-line tools."""


cli.command("seed-tickets")(seed_tickets)
