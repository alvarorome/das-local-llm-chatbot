# Multi-stage image for the Django REST API.
FROM python:3.14-slim AS builder

RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
RUN pip install --no-cache-dir uv

COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project

FROM python:3.14-slim AS runner

RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq5 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Run the app as an unprivileged user.
RUN groupadd --system django && useradd --system --gid django django

COPY --from=builder /app/.venv /app/.venv
COPY restApi ./restApi

ENV VIRTUAL_ENV=/app/.venv \
    PATH="/app/.venv/bin:$PATH" \
    PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    USE_POSTGRES=true

RUN chown -R django:django /app
USER django

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD python restApi/manage.py check || exit 1

# Development server for the academic demo; replace with a production WSGI/ASGI
# server and hardened settings before deploying to a public environment.
CMD ["sh", "-c", "cd restApi && python manage.py migrate --noinput && python manage.py runserver 0.0.0.0:8000"]
