# Module: State Management

Implements both server state (TanStack Query) and client state (Zustand).

## What This Module Provides

- TanStack Query setup for server state (caching, loading, error handling)
- Zustand stores for client state (UI state, theme, sidebar)
- Query client provider configuration
- Custom hooks for data fetching patterns
- Optimistic update patterns

## Implementation Checklist

- [ ] Install TanStack Query and Zustand
- [ ] Set up QueryClient provider in root layout
- [ ] Create Zustand stores in `src/stores/`
- [ ] Create data fetch hooks in `src/hooks/`
- [ ] Implement loading and error states in components
- [ ] Add optimistic update patterns (if needed)
- [ ] Configure query cache defaults (stale time, retry)

## Key Files Created

```
src/
├── stores/
│   └── app-store.ts         # Client state (theme, sidebar, etc.)
├── hooks/
│   ├── use-query.ts         # Query hook wrapper (optional)
│   └── use-mutation.ts      # Mutation hook wrapper (optional)
└── app/
    └── layout.tsx           # QueryClientProvider setup
```

## Dependencies

```bash
npm install @tanstack/react-query zustand
```

## Server State vs Client State

| Concern | Use | Example |
|---------|-----|---------|
| Server state | TanStack Query | User data, contacts, inventory items |
| Client state | Zustand | Sidebar open/closed, theme, form draft state |
| Form state | React Hook Form | Input values during form filling |

## Query Hook Example

```ts
// src/hooks/use-contacts.ts
import { useQuery } from "@tanstack/react-query";

export function useContacts() {
  return useQuery({
    queryKey: ["contacts"],
    queryFn: async () => {
      const res = await fetch("/api/contacts");
      if (!res.ok) throw new Error("Failed to fetch contacts");
      return res.json();
    },
  });
}
```

## Notes

- TanStack Query handles caching, deduping, and background refetching
- Zustand is for state that doesn't come from the server
- Keep data fetching logic in hooks, not in components
- Use optimistic updates for fast UI feedback on mutations