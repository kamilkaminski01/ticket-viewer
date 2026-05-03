.PHONY: build run down recreate isort black flake8 mypy test lint check frontcheck migrations migrate seed bash

build:
	docker compose build

run:
	docker compose up

down:
	docker compose down

recreate:
	docker compose up --build --force-recreate

isort:
	docker compose run --rm --no-deps web isort .

black:
	docker compose run --rm --no-deps web black .

flake8:
	docker compose run --rm --no-deps web flake8 .

mypy:
	docker compose run --rm --no-deps web mypy .

test:
	docker compose run --rm --no-deps web pytest

lint:
	docker compose run --rm --no-deps web isort .
	docker compose run --rm --no-deps web black .
	docker compose run --rm --no-deps web flake8 .
	docker compose run --rm --no-deps web mypy .

check:
	docker compose run --rm --no-deps web isort --check-only .
	docker compose run --rm --no-deps web black --check .
	docker compose run --rm --no-deps web flake8 .
	docker compose run --rm --no-deps web mypy .

frontcheck:
	docker compose run --rm frontend npm run check

migrations:
	docker compose run --rm web alembic revision --autogenerate

migrate:
	docker compose run --rm web alembic upgrade head

seed:
	docker compose run --rm web python -m app.cli seed-tickets

bash:
	docker exec -it ticket-viewer-web-1 bash
