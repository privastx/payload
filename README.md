# Payload

A browser-based REST API client (Postman-lite) built with React, Next.js, and TypeScript.

![Screenshot](screenshot.png)

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Features

- **REST API client** — Send HTTP requests (GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS)
- **Request building** — URL, query parameters, headers, auth, request body
- **Authentication** — Basic, Bearer Token, API Key
- **Request body** — JSON, Text, XML, Form URL-encoded
- **Response viewer** — Syntax-highlighted JSON/XML, raw view, headers, timing/stats
- **Environments** — Variable sets with `{{variable}}` interpolation
- **Collections** — Organize requests into collections and folders
- **Code snippets** — Generate Fetch API and cURL snippets
- **Data persistence** — Export/import collections and environments as JSON files
- **Resizable panels** — Drag to resize request and response panels

## Project Structure

```
src/
├── app/                  # Next.js App Router
│   ├── (dashboard)/      # Main dashboard layout + page
│   ├── layout.tsx        # Root layout
│   └── globals.css       # Tailwind + CSS variables
├── components/
│   ├── ui/               # Base UI primitives (Button, Input, Card)
│   ├── layout/           # Header, Sidebar
│   ├── request/          # RequestBuilder
│   ├── response/         # ResponseViewer
│   └── common/           # Splitter, ErrorBoundary
├── hooks/                # Shared hooks
├── lib/
│   ├── persistence.ts    # Load/save/import/export data
│   ├── requestExecutor.ts # HTTP execution + code snippets
│   ├── utils.ts          # cn, formatBytes, formatDate
│   └── variables.ts      # Variable interpolation
├── stores/
│   └── app-store.ts      # Zustand store (collections, environments, requests)
└── types/
    └── index.ts          # TypeScript type definitions
```

## Data File Format

Collections and environments are stored and exchanged as JSON files:

```json
{
  "version": "1.0",
  "exportedAt": "2026-05-21T12:00:00.000Z",
  "environments": [...],
  "activeEnvironmentId": "...",
  "collections": [...]
}
```

See `docs/project_prompt.md` for the full schema.

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript type checking |
| `npm run format` | Format code with Prettier |

## License

MIT