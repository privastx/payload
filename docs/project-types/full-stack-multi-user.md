# Project Type: Full-Stack Multi-User

This project type is for applications that require authentication, a server database, and multi-user features.

Use this when your app needs:
- User accounts and authentication
- Shared data across users
- Server-side persistence
- Role-based access or permissions
- Complex CRUD workflows

## Selected Modules

- **auth.md** — Authentication setup (NextAuth / Clerk), middleware, protected routes
- **db.md** — Database schema, Drizzle ORM, migrations, seed data
- **state.md** — Server state (TanStack Query) + client state (Zustand)
- **forms.md** — Form handling (React Hook Form + Zod validation)

## Not Included

- `persistence.md` — No client-side persistence needed (server is source of truth)
- No custom persistence layer; rely on server database

## Typical Project Examples

- CRM systems
- Inventory / asset management
- Team collaboration tools
- SaaS dashboards
- Expense trackers
- Project management platforms