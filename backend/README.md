# Backend — Django REST API

The backend provides the REST API for the DAS conversational AI application.

## Responsibilities

- User registration, profile management and password changes.
- JWT authentication and refresh-token handling.
- Conversation and message persistence.
- Per-user usage counters and quota checks.
- Ollama integration for LLM chat completions.
- Administrative user and usage management.
- OpenAPI schema and Swagger UI.

## Requirements

- Python 3.14+
- `uv`
- Ollama running locally, unless using Docker Compose
- PostgreSQL when `USE_POSTGRES=true`; otherwise SQLite is used

## Local setup (SQLite)

```bash
cp .env.example .env
# Edit .env and set a unique SECRET_KEY.
uv sync
uv run python restApi/manage.py migrate
uv run python restApi/manage.py runserver
```

Run Ollama separately and make sure `OLLAMA_HOST` and `OLLAMA_MODEL` in `.env` match the local Ollama service and installed model.

## Useful commands

```bash
uv run python restApi/manage.py createsuperuser
uv run python restApi/manage.py test
uv run python restApi/manage.py check
```

## API documentation

When the backend is running:

- Swagger UI: `http://localhost:8000/api/docs/`
- OpenAPI schema: `http://localhost:8000/api/schema/`
- Health check: `http://localhost:8000/api/healthcheck/`

Configuration details are documented in the root [README](../README.md).
