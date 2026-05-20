# Module: Database

Implements server-side database with Drizzle ORM and PostgreSQL.

## What This Module Provides

- PostgreSQL connection setup
- Drizzle ORM schema definitions
- Migration system (explicit SQL migrations)
- Database client utilities
- Seed data scripts
- Type-safe query patterns

## Implementation Checklist

- [ ] Install Drizzle and PostgreSQL dependencies
- [ ] Set up `drizzle.config.ts`
- [ ] Create database schema (`src/db/schema.ts`)
- [ ] Create database client (`src/db/index.ts`)
- [ ] Write initial migration (`drizzle migrate`)
- [ ] Create seed script
- [ ] Set up query functions or repository patterns
- [ ] Add `.env` variable for `DATABASE_URL`

## Key Files Created

```
src/
├── db/
│   ├── index.ts             # Database client
│   ├── schema.ts            # Drizzle schema definitions
│   └── queries/             # Query functions (optional)
├── drizzle/
│   ├── migrations/          # SQL migration files
│   └── meta/                # Drizzle migration metadata
└── scripts/
    └── seed.ts              # Seed data script
```

## Dependencies

```bash
npm install drizzle-orm pg
npm install -D drizzle-kit typescript
```

## Schema Example

```ts
// src/db/schema.ts
import { pgTable, text, timestamp, integer } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name"),
  email: text("email").unique().notNull(),
  role: text("role").default("member"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
```

## Notes

- Drizzle migrations are explicit SQL files you review before running
- Schema is the source of truth; types are generated from it via `drizzle-kit`
- Keep schema in `src/db/schema.ts`, queries in `src/db/queries/`
- Use `drizzle-kit generate` to create migrations, then review the SQL before applying