<h1 align="center">Ticket Viewer</h1>

Ticket Viewer is a minimal help desk interface that lists support tickets stored in
PostgreSQL and generates AI-powered summaries on demand. The summary endpoint streams
tokens from an OpenAI-compatible LLM API through the backend to the browser using
Server-Sent Events, so each token appears in the UI as soon as the model emits it.

## Resources
- The server side application is written in `FastAPI` using `SQLAlchemy`'s ORM. <br/>
- User interface is written in `TypeScript` using the `React` framework. <br/>
- Styling is handled by [SASS](https://sass-lang.com/). <br/>
- Frontend building tool is handled by [Vite](https://vitejs.dev/). <br/>
- The database is handled by Postgres. <br/>
- The project is maintained in a containerized environment with [Docker](https://www.docker.com/).

## Running from sources

### Environment variables
Before running the project, adjust the [`.envs/.fastapi`](.envs/.fastapi) file with the
following variables:

```sh
DATABASE_URI=postgresql://<user>:<password>@<host>:<port>/<database>
LLM_API_BASE_URL=https://llm-test-api.projects.agentica.studio
LLM_API_KEY=<llm-api-key>
CORS_ORIGINS=http://localhost:5173
```

`DATABASE_URI` must point to a reachable PostgreSQL instance. `LLM_API_BASE_URL` must
point to an OpenAI-compatible chat completions endpoint and `LLM_API_KEY` must contain
a valid bearer token for it. `CORS_ORIGINS` is a comma-separated list of origins
allowed to call the backend from the browser.

### Docker Compose setup
```sh
git clone https://github.com/kamilkaminski01/ticket-viewer.git
cd ticket-viewer/
make build
make run
```
The application will be running at `localhost:5173`

If `make` is not supported, the associated Docker commands can be used directly:

```sh
cd ticket-viewer/
docker compose build
docker compose up
```

[`Makefile`](Makefile) contains common commands that can be used to
build, run, and test the project. The most important commands include:
- `build`: builds the project with Docker Compose.
- `run`: runs the project with Docker Compose.
- `down`: stops the running services.
- `seed`: inserts the sample tickets if the database is empty.
- `lint`: performs backend static code checks.
- `frontcheck`: performs frontend static code checks.
- `test`: runs backend unit tests.
- `bash`: opens a shell inside the running web container.

### Troubleshooting

In case of errors with typing or missing dependencies, try to rebuild the Docker
images:

```sh
make down
make recreate
```

## Code quality standards
### Backend
All backend code is formatted and verified by the `black`, `flake8`, `mypy` and
`isort` tools. Their configurations can be found in the
[`setup.cfg`](backend/setup.cfg) file.

Custom functions and methods use **type hints** to improve IDE code completions,
prevent type errors and extend code documentation.

### Frontend
All frontend code is written in `TypeScript`, formatted and verified by the
`prettier` and `eslint` tools.

---

## Assignment notes

### 1. AI Dev Stack: What AI tools were used in this assignment? Which models do you use?
The whole assignment was implemented with the help of [Claude Code](https://www.anthropic.com/claude-code),
Anthropic's official terminal coding agent, driven by the **Claude Opus 4.7** model.
Claude Code handled file edits, ran the linters and tests, brought the Docker stack
up, and connected to a Chrome browser via MCP to verify the streaming behavior
visually.

### 2. API discovery: How did you find the model name? Walk through your process.
The task description does not name the model exposed by the LLM API. The discovery
process was:

1. Hit the OpenAI-compatible models endpoint:
   ```sh
   curl -H "Authorization: Bearer <key>" https://llm-test-api.projects.agentica.studio/v1/models
   ```
2. The response contained a single model: `unsloth/Qwen3.5-9B`.
3. Rather than hardcoding that string, [`LLMService._resolve_model`](backend/app/services/llm.py)
   queries `models.list()` on first use, picks the first available id and caches it
   for the lifetime of the process. The model name therefore appears nowhere in the
   source code or in any environment file.
4. While debugging the streaming behavior it became clear the model emits a
   non-standard `delta.reasoning_content` field while it is "thinking" before the
   real answer. Qwen 3.x's reasoning mode is disabled by passing
   `extra_body={"chat_template_kwargs": {"enable_thinking": False}}` to the chat
   completions call, and the service forwards `reasoning_content` from
   `delta.model_extra` as a safety net for any future model that exposes it.

### 3. Streaming architecture: How does the LLM response flow from the API through your backend to the frontend? Draw the data path. What happens if the LLM API is slow or drops mid-stream?
The data path is:

```
Qwen 3.5 (vLLM/llama.cpp)
        │  HTTP/2 chunked SSE
        ▼
openai AsyncOpenAI client (httpx, http2=True)
        │  async for chunk in stream
        ▼
LLMService.stream_summary  ── yields text tokens
        │
        ▼
FastAPI StreamingResponse  ── wraps each token in SSE frames
        │  HTTP/1.1 chunked, text/event-stream
        ▼
Browser (axios fetch adapter, responseType: 'stream')
        │  ReadableStream<Uint8Array>
        ▼
useTicketSummary hook       ── parses SSE blocks, updates React state per token
        │
        ▼
TicketDetailPage            ── re-renders with the growing summary
```

A subtle but important detail: with the default HTTP/1.1 transport the openai SDK
appeared to buffer the whole response and emit it in one burst at the end. The cause
was Python's `ssl` module reading complete TLS records (~16 KB) before yielding
decrypted bytes — a 50-token Qwen reply fits in a single record, so nothing reaches
the user-space code until the response is complete. Switching the underlying
`httpx.AsyncClient` to HTTP/2 multiplexes the response into smaller data frames that
are delivered as they arrive, restoring real token-by-token streaming.

**Slow LLM:** tokens simply arrive slowly. The frontend keeps the connection open and
appends each token as soon as the SSE block is parsed. A blinking cursor next to the
last token signals to the user that more content is on the way.

**Mid-stream drop:** any `OpenAIError` raised inside `stream_summary` is caught in the
endpoint, converted into an `event: error` SSE frame and forwarded to the client. The
hook then surfaces the error message in an `<ErrorMessage>` banner without discarding
the partial summary that was already streamed. The user can also abort manually with
the **Stop** button, which calls `AbortController.abort()` on the underlying axios
request.

### 4. Database: How did you structure the schema? What would you change if this needed to support thousands of tickets with full-text search?
The schema is intentionally minimal: a single `tickets` table with `id`, `title`,
`description`, `status` (enum of `open` / `in_progress` / `resolved`) and
`created_at`, plus an index on `status` for the list filter.

If this needed to scale to thousands of tickets with full-text search:
- Add `assignee_id`, `reporter_id`, `priority`, `tags` and a separate `comments`
  table. Implement foreign keys with `ON DELETE` semantics.
- Create a searchable text column combining `title` and `description`, index it for fast lookup,
  and let the API accept a `?q=` search parameter. For more advanced or multilingual search, use
  tools like Meilisearch, Elasticsearch, or OpenSearch.
- Replace offset pagination with keyset/cursor pagination on `(created_at, id)` so
  that page latency stays constant as the table grows.
- Move to async SQLAlchemy + `asyncpg` so list/detail handlers can run on the same
  event loop as the streaming endpoint.
- Cache generated summaries in a `ticket_summaries` table keyed by `(ticket_id,
  description_hash)` so they are not regenerated on every click.

### 5. Credentials: How did you handle API keys and database credentials in your code? What would you do differently in a production deployment?
Credentials live in [`.envs/.fastapi`](.envs/.fastapi) and are loaded by Pydantic's
`BaseSettings` in [`backend/app/config.py`](backend/app/config.py). Both the LLM API key and the
PostgreSQL DSN are required to start the application — missing variables fail loud
at startup rather than silently using a default.

In a production deployment I would:
- Store secrets in a managed secret store (AWS Secrets Manager, GCP Secret Manager,
  HashiCorp Vault) and inject them into containers at runtime instead of mounting an
  env file.
- Use IAM database authentication where supported, so application instances receive
  short-lived tokens rather than a long-lived password.
- Rotate the LLM API key on a schedule.
- Separate the `.envs/.fastapi` file into per-environment files (dev, staging, prod)
  managed by the deployment pipeline, never checked into source control.

### 6. Tradeoffs: What did you skip or simplify due to the time constraint? What would you add first if you had another 3 hours?
Skipped or simplified to fit the time budget:
- No authentication, authorization or per-user data scoping.
- No ticket creation, edit or delete UI — the seed script is the only writer.
- No pagination, sorting or search on the list endpoint.
- Generated summaries are not persisted; clicking **Regenerate Summary** always
  hits the LLM again.
- No frontend tests; the backend has a small pytest suite covering the list and
  detail endpoints.
- No structured logging, metrics or tracing.

With another three hours I would, in order:
1. Persist generated summaries in a `ticket_summaries` table so navigating away and
   back does not require re-running the LLM call.
2. Add ticket create/edit forms on the frontend, backed by `POST` and `PATCH`
   endpoints with Pydantic validation.
3. Add `?q=` search and cursor pagination to the list endpoint.
4. Add a small React Testing Library suite around `useTicketSummary` to lock in the
   "stop / regenerate / handle error frame" behavior.

### 7. Time spent
Roughly three hours, spread over a few sessions rather than one block. The initial
scaffolding (atomic-design folders, FastAPI app factory, Alembic setup, Docker
files) was quick because I used one of my existing projects as a structural reference.
The two things that took longer than expected:
- Disabling Qwen's "thinking" mode and discovering the HTTP/2-vs-TLS-record buffering
  issue that made the streaming look like one big burst at the end of the response.
- Cleaning up the static-analysis warnings PyCharm raised against pydantic-settings
  and the SQLAlchemy 2.0 typed columns — most of them were IDE false positives, so
  the work was deciding which ones to fix in code and which to leave alone.
