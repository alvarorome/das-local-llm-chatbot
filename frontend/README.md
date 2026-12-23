# Frontend — Next.js Application

The frontend provides the browser interface for the DAS chatbot, including registration, login, conversation management, user profile settings and the administrator panel.

## Stack

- Next.js 16.1.6
- React 19.2.3
- JavaScript
- CSS Modules

## Local setup

```bash
npm ci
npm run dev
```

Open `http://localhost:3000`. By default, the frontend sends API requests to `http://localhost:8000`. Set `NEXT_PUBLIC_API_URL` to use a different backend endpoint.

## Available scripts

```bash
npm run dev      # Development server
npm run build    # Production build
npm start        # Serve production build
npm run lint     # ESLint
```

See the root [README](../README.md) for the full-stack setup.
