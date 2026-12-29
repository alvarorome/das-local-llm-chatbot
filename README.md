<div align="center">

# DAS — Local LLM Chat Application

### A full-stack conversational AI application with locally hosted language-model inference

![Next.js](https://img.shields.io/badge/Next.js-16.1.6-black?logo=next.js&logoColor=white)
![React](https://img.shields.io/badge/React-19.2.3-61DAFB?logo=react&logoColor=black)
![Django](https://img.shields.io/badge/Django-6.0-092E20?logo=django&logoColor=white)
![Ollama](https://img.shields.io/badge/LLM-Ollama-111111)
![Docker Compose](https://img.shields.io/badge/Docker%20Compose-2496ED?logo=docker&logoColor=white)

**Development of Applications and Services · Comillas Pontifical University (ICAI)**

</div>

---

## Overview

DAS is a collaborative academic project that provides a web interface for interacting with a locally served Large Language Model (LLM), while managing user accounts, conversations and usage limits through a REST API.

The application separates the user interface, application logic, persistence and model inference into dedicated services.

<p align="center">
  <img src="docs/architecture-overview.svg" width="100%" alt="DAS application architecture: Next.js frontend, Django REST API, application services, database and Ollama local inference" />
</p>

## Product Capabilities

| Area | Features |
|---|---|
| **Authentication** | Registration, login and JWT access/refresh token flow |
| **Conversations** | Create chats, send messages, retrieve history and delete conversations |
| **Local inference** | Send conversation context to an Ollama-served model (`llama3.2:3b` by default) |
| **User profiles** | View and update profile information and change passwords |
| **Usage tracking** | Per-user message counters, configurable quota fields and 30-day reset cycle in the current implementation |
| **Administration** | User listing, email updates, password resets and manual usage resets |
| **API documentation** | OpenAPI schema and interactive Swagger UI through `drf-spectacular` |
| **Local orchestration** | Docker Compose for frontend, backend, PostgreSQL and Ollama services |

## Request Lifecycle

```mermaid
sequenceDiagram
    actor User
    participant UI as Next.js / React
    participant API as Django REST API
    participant DB as PostgreSQL / SQLite
    participant LLM as Ollama Runtime
    User->>UI: Sign in and submit chat message
    UI->>API: REST request with JWT
    API->>DB: Verify user, conversation and quota
    API->>DB: Load conversation context
    API->>LLM: Send system prompt + message history
    LLM-->>API: Generated response
    API->>DB: Persist response and update usage
    API-->>UI: Return assistant message
    UI-->>User: Render conversation
```

## Technology Stack

| Component | Technologies | Responsibility |
|---|---|---|
| Frontend | Next.js 16, React 19, JavaScript, CSS Modules | Authentication, chat interface, conversation history, profile and admin pages |
| Backend API | Python 3.14+, Django 6, Django REST Framework | Authentication, user and chat management, usage tracking, API endpoints |
| LLM integration | Ollama Python client and runtime | Local language-model inference using conversation context |
| Persistence | PostgreSQL 16; SQLite for local development | Users, conversations, messages and usage records |
| API documentation | drf-spectacular, OpenAPI, Swagger UI | API schema and interactive documentation |
| Orchestration | Docker, Docker Compose | Local multi-service environment |

## Repository Structure

```text
.
├── backend/
│   └── restApi/
│       ├── ai/                 # Ollama integration
│       ├── chats/              # Conversations, messages and usage tracking
│       ├── users/              # Accounts, profiles and admin operations
│       ├── healthcheck/        # Health-check endpoint
│       └── restApi/            # Django configuration and URL routing
├── frontend/
│   ├── src/app/                # Next.js application routes
│   ├── src/components/         # Reusable UI components
│   ├── src/services/           # API client and application services
│   └── src/utils/              # Routing, storage and validation helpers
├── docs/
│   ├── ARCHITECTURE.md
│   ├── architecture-overview.svg
│   └── API.md
├── docker-compose.yml
├── .env.example
└── README.md
```

## Getting Started

### Prerequisites

- Docker Desktop with Docker Compose, **or** Python 3.14+, `uv`, Node.js 20+ and npm.
- Additional disk space for the Ollama model; the default model is downloaded on first startup.

### Option A — Docker Compose

1. Clone the repository:

   ```bash
   git clone https://github.com/alvarorome/das-local-llm-chatbot.git
   cd das-local-llm-chatbot
   ```

2. Create the local environment file:

   ```bash
   cp .env.example .env
   ```

   On Windows PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

3. Edit `.env`. Replace `POSTGRES_PASSWORD` and `DJANGO_SECRET_KEY` with your own local values. Do not commit `.env`.

   Generate a Django secret key:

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

If another model is installed, set `OLLAMA_MODEL` in the backend environment file to its exact Ollama model name.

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

The frontend expects the backend at `http://localhost:8000` by default. Configure `NEXT_PUBLIC_API_URL` if the backend is hosted elsewhere.

## Local Development URLs

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| Swagger UI | http://localhost:8000/api/docs/ |
| OpenAPI schema | http://localhost:8000/api/schema/ |
| Health check | http://localhost:8000/api/healthcheck/ |
| Ollama API | http://localhost:11434 |

## API Overview

| Route group | Purpose |
|---|---|
| `/api/auth/` | Obtain and refresh JWT tokens |
| `/api/users/` | Registration, profile, logout and password operations |
| `/api/chats/` | Create, list, retrieve and delete conversations; submit messages |
| `/api/usage/` | Retrieve the authenticated user's message usage |
| `/api/admin/` | Administrator operations for user management |
| `/api/docs/` | Interactive Swagger UI |

See [`docs/API.md`](docs/API.md) for routes documented from the source code.

## Development Notes & Limitations

- This repository documents an academic project and local development setup; it is **not a production deployment template**.
- The Docker backend currently starts with Django's development server. A production deployment should use a production-grade WSGI/ASGI server, HTTPS, hardened CORS/host settings, managed secrets and operational monitoring.
- Automated tests are limited in the supplied source. Review and expand backend and frontend test coverage before relying on the application in production.
- The message quota and reset behaviour are application-level demonstration features, not a billing or abuse-prevention system.
- The Ollama model must be available to the Ollama service before chat requests can be processed.

## Security & Academic Attribution

Never commit `.env`, database files, user data, access tokens or production credentials. Replace example credentials and generate a unique Django secret key for each environment.

This application was developed as part of the **Development of Applications and Services (DAS)** coursework at **Comillas Pontifical University (ICAI)**. It is a collaborative academic project; see [`CONTRIBUTORS.md`](CONTRIBUTORS.md) for team attribution.

No open-source licence is currently included. Please obtain agreement from the project contributors before redistributing or reusing the source code.
