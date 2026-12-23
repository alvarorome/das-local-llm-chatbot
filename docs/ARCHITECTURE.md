# Application Architecture

The application follows a frontend/API/service architecture with a separately hosted LLM runtime.

```mermaid
flowchart TB
    Browser[Browser] --> Web[Next.js / React UI]
    Web -->|REST requests + JWT| Django[Django REST Framework]
    Django --> Users[Users and JWT authentication]
    Django --> Chats[Chats, messages and usage]
    Chats --> Storage[(PostgreSQL or SQLite)]
    Chats --> LLMClient[Ollama Python client]
    LLMClient --> Runtime[Ollama runtime]
    Runtime --> Model[Local chat model\nllama3.2:3b by default]
```

## Request lifecycle

1. A user registers or signs in through the Next.js interface.
2. The backend issues JWT tokens; the frontend attaches the access token to authenticated API requests.
3. The user creates or opens a conversation and submits a message.
4. Django verifies conversation ownership and checks the user's message quota.
5. The backend loads the conversation history, adds the system prompt and sends the messages to Ollama.
6. The LLM response is stored with the conversation and returned to the frontend.
7. Usage counters are updated after a successful response.

## Responsibilities

- **Frontend:** routing, forms, chat interaction, account/profile screens, admin UI, theme preferences and API client utilities.
- **Backend:** user management, token authentication, access control, conversation persistence, quota tracking, Ollama integration and API schema.
- **Database:** stores application records. PostgreSQL is configured for the Compose setup; SQLite is supported for local backend development.
- **Ollama:** runs the selected language model and exposes its local API to the backend service.

This describes the implementation in the repository; it is not a production deployment architecture.
