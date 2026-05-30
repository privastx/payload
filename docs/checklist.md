# Payload Development Checklist

## Phase 1: Foundation

- [ ] **TypeScript types** — Define types for the data model
  - `DataFile` (version, exportedAt, environments, activeEnvironmentId, collections)
  - `Environment` (id, name, variables)
  - `Variable` (key, value, enabled)
  - `Collection` (id, name, description, folders)
  - `Folder` (id, name, requests)
  - `Request` (id, name, method, url, headers, auth, body, queryParams)
  - `Header`, `QueryParam`, `RequestBody`, `AuthConfig`
  - `ApiResponse` (status, statusText, headers, data, duration, size)

- [ ] **Variable interpolation utility** — Resolve `{{variable}}` syntax
  - `resolveVariables(str, variables)` — replaces `{{key}}` with values from active environment
  - Only replace enabled variables
  - Leave unresolved variables as-is (or mark them)

- [ ] **Zustand store** (`src/stores/app-store.ts`)
  - State: `collections`, `environments`, `activeEnvironmentId`, `selectedRequestId`, `response`, `isLoading`
  - Actions: CRUD for collections, folders, requests, environments
  - Actions: select environment, select request, set response
  - Persist to JSON file via persistence layer

- [ ] **Persistence layer** (`src/lib/persistence.ts`)
  - `loadData()` — load from localStorage or default empty state
  - `saveData(data)` — save to localStorage
  - `exportData()` — trigger JSON file download
  - `importData(file)` — read JSON file, validate, return parsed data
  - `clearData()` — reset to empty state

## Phase 2: Core UI Components

- [ ] **Sidebar** (`src/components/layout/sidebar.tsx`)
  - Collections tree view (expandable folders, clickable requests)
  - Active request highlighting
  - Environments dropdown/switcher at top or bottom
  - Add/edit/delete collections, folders, requests
  - Add/edit/delete environments

- [ ] **Request Builder Panel** (`src/components/request/RequestBuilder.tsx`)
  - Method selector (GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS)
  - URL input with variable support
  - Query params editor (key-value with enable/disable toggle)
  - Headers editor (key-value with enable/disable toggle)
  - Auth section with type selector (none, basic, bearer, api-key)
  - Body section with type selector (json, text, xml, form-urlencoded)
  - Send button

- [ ] **Response Viewer Panel** (`src/components/response/ResponseViewer.tsx`)
  - Tabs: Body, Headers, Preview (or similar)
  - Formatted JSON/XML syntax highlighting (use `react-syntax-highlighter` or similar)
  - Raw text view
  - Headers table
  - Stats bar: status code, status text, duration, size
  - Copy response button

## Phase 3: HTTP Execution

- [ ] **Request executor** (`src/lib/requestExecutor.ts`)
  - Build URL with query params and variable resolution
  - Build headers (resolve variables, add auth headers)
  - Build body based on type (JSON stringify, form-urlencoded, raw, XML)
  - Apply auth:
    - Basic: `Authorization: Basic base64(username:password)`
    - Bearer: `Authorization: Bearer {{token}}`
    - API Key: configurable header name + value
  - Execute with `fetch()`
  - Measure duration, calculate response size
  - Return `ApiResponse` object
  - Handle errors (network, timeout, CORS)

- [ ] **Code snippet generator** (`src/lib/codeSnippets.ts`)
  - `generateFetchSnippet(request)` — browser fetch API
  - `generateCurlSnippet(request)` — curl command
  - Resolve variables in snippets

## Phase 4: Layout & Integration

- [ ] **Dashboard layout** (`src/app/(dashboard)/layout.tsx`)
  - Sidebar (left) + main content (right)
  - Main content split: request builder (top) + response viewer (bottom)
  - Resizable or fixed split

- [ ] **Dashboard page** (`src/app/(dashboard)/page.tsx`)
  - Wire up all components
  - Handle empty state (no request selected)
  - Handle loading states

## Phase 5: Polish

- [ ] **Empty state component** — when no request is selected
- [ ] **Skeleton loaders** — while requests are executing
- [ ] **Error handling** — toast notifications for errors
- [ ] **Keyboard shortcuts** — Ctrl/Cmd+Enter to send request
- [ ] **Test import/export** — verify round-trip
- [ ] **Test variable resolution** — all auth types, body types
- [ ] **Final lint/typecheck/build**