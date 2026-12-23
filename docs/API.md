# API Reference

The backend exposes a Django REST Framework API. Interactive documentation is served by `drf-spectacular`.

- Swagger UI: `http://localhost:8000/api/docs/`
- OpenAPI schema: `http://localhost:8000/api/schema/`

## Authentication

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/login/` | Obtain JWT access and refresh tokens |
| POST | `/api/auth/refresh/` | Refresh an access token |
| POST | `/api/users/register/` | Register a new account |
| POST | `/api/users/logout/` | Blacklist a refresh token |

## User profile

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/users/profile` | Retrieve the authenticated user's profile |
| PUT | `/api/users/profile` | Update profile fields |
| PUT | `/api/users/profile/password` | Change the authenticated user's password |

## Conversations and usage

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/chats/` | List the authenticated user's conversations |
| POST | `/api/chats/` | Create a conversation |
| GET | `/api/chats/{chat_id}/` | Retrieve a conversation's messages |
| DELETE | `/api/chats/{chat_id}/` | Delete a conversation |
| POST | `/api/chats/{chat_id}/message/` | Send a message and request an LLM response |
| GET | `/api/usage/` | Retrieve the authenticated user's usage counters |

## Administration

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/admin/users/` | List users (administrator permission required) |
| PATCH | `/api/users/admin/{user_id}/` | Update an administrative user field |
| POST | `/api/users/admin/{user_id}/password/` | Set a user's password (administrator permission required) |
| POST | `/api/users/admin/{user_id}/reset-usage/` | Reset a user's message usage (administrator permission required) |

## Health check

- GET `/api/healthcheck/`

For exact request and response schemas, use Swagger UI rather than relying on this summary.
