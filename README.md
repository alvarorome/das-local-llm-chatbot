<div align="center">

# DAS — Local LLM Chat Application

**A full-stack conversational AI application built with Next.js, Django REST Framework and Ollama.**

[![Next.js](https://img.shields.io/badge/Next.js-16.1.6-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2.3-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Django](https://img.shields.io/badge/Django-6.0-092E20?logo=django)](https://www.djangoproject.com/)
[![Python](https://img.shields.io/badge/Python-3.14-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![Ollama](https://img.shields.io/badge/LLM-Ollama-111111)](https://ollama.com/)
[![Docker Compose](https://img.shields.io/badge/Containerization-Docker%20Compose-2496ED?logo=docker&logoColor=white)](https://docs.docker.com/compose/)

</div>

---

## Overview

DAS (Development of Applications and Services) is a full-stack conversational AI application developed as an academic project at Comillas Pontifical University (ICAI). It provides a web interface for interacting with a locally served Large Language Model (LLM), while managing user accounts, conversations and usage limits through a REST API.

The application separates the user interface, application logic, persistence and language-model inference into dedicated services. The frontend is built with Next.js and React, the backend exposes a Django REST Framework API, and Ollama serves the configured LLM.

## Features

- **User authentication:** account registration, login and JWT access/refresh token flow.
- **Conversational interface:** create conversations, send messages, retrieve chat history and delete chats.
- **Local LLM integration:** send conversation history to an Ollama-served model (the current default is `llama3.2:3b`).
- **User profile management:** view and update profile information and change passwords.
- **Usage tracking:** per-user message counters, configurable quota fields and a 30-day reset cycle in the current implementation.
- **Administration panel:** administrative user listing, email updates, password resets and manual usage resets.
- **API documentation:** OpenAPI schema and interactive Swagger UI through `drf-spectacular`.
- **Containerized development environment:** Docker Compose orchestration for the frontend, backend, PostgreSQL and Ollama services.

## Architecture

```mermaid
flowchart LR
    U[User / Browser] --> FE[Next.js + React Frontend]
    FE -->|HTTP + JWT| API[Django REST Framework API]
    API --> AUTH[Users & JWT Authentication]
    API --> CHAT[Chat & Usage Services]
    CHAT --> DB[(PostgreSQL<br/>or SQLite for local development)]
    CHAT --> LLM[Ollama Client]
    LLM --> O[Ollama Runtime]
    O --> MODEL[Configured Local LLM<br/>default: llama3.2:3b]
```

### Main components

| Component | Technologies | Responsibility |
|---|---|---|
| Frontend | Next.js 16, React 19, JavaScript, CSS Modules | Authentication screens, chat interface, conversation history, profile and admin pages |
| Backend API | Python 3.14, Django 6, Django REST Framework | Authentication, user and chat management, usage tracking and API endpoints |
| LLM integration | Ollama Python client, Ollama runtime | Sends conversation context to a locally hosted language model |
| Persistence | PostgreSQL 16, SQLite for local development | Stores users, conversations, messages and usage records |
| API documentation | drf-spectacular, Swagger UI | OpenAPI schema and interactive API documentation |
| Orchestration | Docker, Docker Compose | Runs the application services in a coordinated local environment |

## Repository structure

```text
.
├── backend/
│   ├── restApi/
│   │   ├── ai/                 # Ollama integration
│   │   ├── chats/              # Conversations, messages and usage tracking
│   │   ├── users/              # User accounts, profile and admin operations
│   │   ├── healthcheck/        # Health-check endpoint
│   │   └── restApi/            # Django project configuration and URLs
│   ├── pyproject.toml          # Python dependencies and project metadata
│   ├── uv.lock                 # Locked Python dependency versions
│   └── Dockerfile
├── frontend/
│   ├── src/app/                # Next.js application routes
│   ├── src/components/         # Reusable UI components
│   ├── src/services/           # API client and application services
│   ├── src/utils/              # Routing, storage and validation helpers
│   ├── package.json
│   └── Dockerfile
├── docs/
│   ├── ARCHITECTURE.md
│   └── API.md
├── docker-compose.yml
├── .env.example
└── README.md
```

## Technology stack

**Frontend**
- Next.js `16.1.6`
- React `19.2.3`
- JavaScript and CSS Modules

**Backend**
- Python `3.14+`
- Django `6.0+`
- Django REST Framework
- Simple JWT for token-based authentication
- drf-spectacular for OpenAPI documentation
- Ollama Python client

**Infrastructure and data**
- Ollama (`llama3.2:3b` by default)
- PostgreSQL `16` (Docker Compose)
- SQLite (local backend development)
- Docker and Docker Compose
- `uv` for Python dependency management

## Getting started

### Prerequisites

- Docker Desktop with Docker Compose **or** Python 3.14+, `uv`, Node.js 20+ and npm.
- Ollama model storage requires additional disk space. The default model is downloaded on first startup.

### Option A — Run with Docker Compose

1. Clone the repository and enter its root directory:

   ```bash
   git clone <your-repository-url>
   cd <repository-folder>
   ```

2. Create your local environment file:

   ```bash
   cp .env.example .env
   ```

   On Windows PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

3. Edit `.env`. Replace `POSTGRES_PASSWORD` and `DJANGO_SECRET_KEY` with your own local values. Do not commit `.env`.

   Generate a Django secret key with:

   ```bash
   python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
   ```

4. Build and start the services:

   ```bash
   docker compose up --build -d
   ```

5. Follow the initial Ollama model download:

   ```bash
   docker compose logs -f ollama-init
   ```

6. Create an administrator account:

   ```bash
   docker compose exec backend python restApi/manage.py createsuperuser
   ```

### Option B — Run services locally

#### 1. Start Ollama

Install Ollama, then run:

```bash
ollama pull llama3.2:3b
ollama serve
```

If a different model is installed, set `OLLAMA_MODEL` in the backend environment file to its exact Ollama model name.

#### 2. Start the Django backend

```bash
cd backend
cp .env.example .env
uv sync
uv run python restApi/manage.py migrate
uv run python restApi/manage.py runserver
```

The backend uses SQLite by default for local development. Set `OLLAMA_HOST` to the address where Ollama is running (default: `http://localhost:11434`).

#### 3. Start the Next.js frontend

In a separate terminal:

```bash
cd frontend
npm ci
npm run dev
```

The frontend expects the backend at `http://localhost:8000` by default. To use another backend address, set `NEXT_PUBLIC_API_URL` in the frontend build/runtime environment as appropriate.

## Local URLs

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| API documentation | http://localhost:8000/api/docs/ |
| OpenAPI schema | http://localhost:8000/api/schema/ |
| Health check | http://localhost:8000/api/healthcheck/ |
| Ollama API | http://localhost:11434 |

## API overview

The main API route groups include:

- `/api/auth/` — obtain and refresh JWT tokens.
- `/api/users/` — registration, profile, logout and password operations.
- `/api/chats/` — create, list, retrieve and delete conversations; submit chat messages.
- `/api/usage/` — retrieve the authenticated user's message usage.
- `/api/admin/` — administrator operations for user management.
- `/api/docs/` — interactive Swagger UI.

See [docs/API.md](docs/API.md) for the routes verified in the source code.

## Configuration

The root `.env.example` configures Docker Compose. The backend also has its own `backend/.env.example` for local SQLite-based development.

| Variable | Purpose |
|---|---|
| `OLLAMA_MODELS` | Comma-separated models downloaded by the initialization container |
| `OLLAMA_MODEL` | Model selected by the backend for chat generation |
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | PostgreSQL connection configuration |
| `DJANGO_SECRET_KEY` | Django secret key passed to the backend container |
| `DEBUG` | Django debug mode; enabled only for local development |
| `ALLOWED_HOSTS` | Comma-separated Django allowed hosts |
| `CORS_ALLOW_ALL_ORIGINS` | Development CORS switch; restrict this outside local development |
| `NEXT_PUBLIC_API_URL` | Backend URL embedded into the frontend build |

## Development notes and limitations

- This repository documents an academic project and a local development setup; it is **not a production deployment template**.
- The Docker backend currently starts with Django's development server. A production deployment should use a production-grade WSGI/ASGI server, HTTPS, hardened CORS/hosts settings, managed secrets and operational monitoring.
- Automated tests are limited in the supplied source. Review and expand backend and frontend test coverage before relying on the application in production.
- The configured message quota and reset behaviour are application-level demonstration features, not a billing or abuse-prevention system.
- The Ollama model must be available to the Ollama service before chat requests can be processed.

## Security and environment files

Never commit `.env`, database files, user data, access tokens or production credentials. The repository includes example configuration files only. Replace all example credentials and generate a unique Django secret key for each environment.

## Academic context and attribution

This application was developed as part of the **Development of Applications and Services (DAS)** coursework at **Comillas Pontifical University (ICAI)**. It is a collaborative academic project; see [CONTRIBUTORS.md](CONTRIBUTORS.md) for the team attribution.

No open-source license is currently included. Please obtain agreement from the project contributors before redistributing or reusing the source code.
