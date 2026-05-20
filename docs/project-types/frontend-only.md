# Project Type: Frontend-Only

This project type is for applications that run entirely in the browser with no backend, no authentication, and no server database.

Use this when your app's complexity is primarily in:
- Client-side state management
- Local persistence (IndexedDB, localStorage)
- Complex UI interactions
- API consumption (not API provision)

## Selected Modules

- **state.md** — Complex client state (Zustand), TanStack Query for any API calls
- **persistence.md** — IndexedDB wrapper + localStorage patterns for client-side data
- **ui.md** — UI component system for complex layouts and dynamic interfaces
- **hooks.md** — Shared hooks for the project

## Not Included

- `auth.md` — No user accounts or authentication
- `db.md` — No server database or ORM
- `forms.md` — Minimal form handling if any, not the full RHF + Zod pattern

## Typical Project Examples

- Browser API clients (Postman-lite)
- Developer tools
- Static sites with client-side interactivity
- Dashboards with mock data
- Client-side persistence apps
- JSON/SQL playgrounds
- Log viewers