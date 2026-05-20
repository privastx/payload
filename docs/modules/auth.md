# Module: Authentication

Implements user authentication for full-stack multi-user applications.

## What This Module Provides

- Authentication setup (NextAuth.js or Clerk)
- Protected route middleware
- Login / register / logout pages
- Session management
- Role-based access control patterns
- API route protection

## Implementation Checklist

- [ ] Install auth dependencies (`next-auth` or `@clerk/nextjs`)
- [ ] Configure auth provider(s) (email, OAuth, etc.)
- [ ] Set up auth middleware for protected routes
- [ ] Create login/register pages
- [ ] Create auth context or hooks for checking session
- [ ] Protect API routes with auth checks
- [ ] Implement role-based access patterns (if needed)
- [ ] Add session refresh / token handling
- [ ] Add `.env` variables for auth secrets

## Key Files Created

```
src/
├── lib/auth.ts              # Auth configuration
├── middleware.ts             # Route protection middleware
├── app/(auth)/login/page.tsx
├── app/(auth)/register/page.tsx
├── app/(auth)/layout.tsx    # Auth layout (no sidebar, centered)
└── hooks/use-auth.ts         # Auth session hooks
```

## Dependencies

```bash
# NextAuth.js approach
npm install next-auth

# Clerk approach
npm install @clerk/nextjs
```

## Notes

- Choose one auth provider and stick with it
- NextAuth.js is more flexible, Clerk is more opinionated but faster to set up
- Middleware protects routes server-side; hooks handle client-side UI state
- Store user roles in the database, not localStorage