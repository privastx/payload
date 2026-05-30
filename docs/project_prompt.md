# Payload

A browser-based REST API client (Postman-lite) built to showcase React, Next.js, and TypeScript expertise.

Use project type: `frontend-only`

## Requirements

### Core Features

- **REST API client** — send HTTP requests (GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS)
- **Request building:**
  - URL with query parameters
  - Headers editor (key-value pairs)
  - Auth: Basic, Bearer Token, API Key
  - Request body: JSON (primary emphasis), form-urlencoded, raw text, XML
- **Response viewer:**
  - Formatted JSON/XML syntax highlighting
  - Raw view
  - Response headers display
  - Timing/stats (status, size, duration)
  - Copy response to clipboard

### Organization

- **Collections** — group requests into named collections
- **Folders** — organize requests within collections
- **Environments/Variables** — define key-value variable sets, switch between them, reference variables in requests (e.g., `{{baseUrl}}/users`)
- **Request history** — session-only (cleared on page refresh, not persisted)

### Data Persistence

- Collections, folders, and environments stored as a **local JSON file**
- **Export** collections/environments as JSON file download
- **Import** collections/environments from JSON file
- No permanent request history storage

### Code Snippets

- Generate code snippets from a request (fetch API, curl, etc.)

### UI

- Simple, Postman-like layout: sidebar (collections/environments), request builder panel, response panel
- Not complex — focus on functionality over polish

### Data File Format

The application uses a JSON file for import/export with the following structure:

```json
{
  "version": "1.0",
  "exportedAt": "2026-05-21T12:00:00.000Z",
  "environments": [
    {
      "id": "env_abc123",
      "name": "Development",
      "variables": [
        { "key": "baseUrl", "value": "https://api.dev.example.com", "enabled": true }
      ]
    }
  ],
  "activeEnvironmentId": "env_abc123",
  "collections": [
    {
      "id": "col_xyz789",
      "name": "Users API",
      "description": "User management endpoints",
      "folders": [
        {
          "id": "fld_001",
          "name": "User CRUD",
          "requests": [
            {
              "id": "req_001",
              "name": "Get All Users",
              "method": "GET",
              "url": "{{baseUrl}}/users",
              "headers": [
                { "key": "Authorization", "value": "Bearer {{apiKey}}", "enabled": true }
              ],
              "auth": {
                "type": "bearer",
                "token": "{{apiKey}}"
              },
              "body": {
                "type": "json",
                "raw": ""
              },
              "queryParams": [
                { "key": "page", "value": "1", "enabled": true }
              ]
            }
          ]
        }
      ]
    }
  ]
}
```

**Key conventions:**

- **`id`** — unique identifiers (generate with `nanoid` or similar)
- **`{{variable}}`** — variable interpolation syntax in URLs, headers, auth, body
- **`enabled`** on variables/headers/query params — lets users temporarily disable without deleting
- **`activeEnvironmentId`** — tracks which environment is currently selected
- **`body.type`** — `"json" | "text" | "xml" | "form-urlencoded"`
- **`auth.type`** — `"none" | "basic" | "bearer" | "api-key"`
- **`queryParams`** — array of key-value pairs (same `enabled` pattern as headers)

## Out of Scope

- Importing Postman collections or OpenAPI specs
- Request scripting / pre-request scripts
- Collection runner / batch execution
- Response history per request
- Collaboration / sharing features
- OAuth 2.0 (can be added later)
- Multipart/form-data with file upload (can be added later)
- GraphQL, WebSocket, gRPC support

## Notes

- Emphasis is on showcasing React, Next.js, and TypeScript expertise
- Server-side features are acceptable if needed to accomplish the task, but the application is primarily frontend-only
- The JSON file format is application-specific (not Postman-compatible), with import/export capabilities