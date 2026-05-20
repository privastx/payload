# Module: Shared Hooks

Implements reusable React hooks for common patterns.

## What This Module Provides

- `useDebounce` — Debounce values for search/filter inputs
- `useLocalStorage` — Sync state with localStorage
- `useMediaQuery` — Responsive media query hooks
- Custom hooks for data fetching patterns (when not using TanStack Query)

## Implementation Checklist

- [ ] Create `src/hooks/use-debounce.ts`
- [ ] Create `src/hooks/use-local-storage.ts`
- [ ] Create `src/hooks/use-media-query.ts`
- [ ] Add project-specific hooks as needed

## Key Files Created

```
src/
└── hooks/
    ├── use-debounce.ts
    ├── use-local-storage.ts
    └── use-media-query.ts
```

## Dependencies

None — these are pure React hooks.

## Hook Examples

### useDebounce

```ts
// src/hooks/use-debounce.ts
import { useState, useEffect } from "react";

export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
```

### useLocalStorage

```ts
// src/hooks/use-local-storage.ts
import { useState, useEffect } from "react";

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === "undefined") return initialValue;
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(key, JSON.stringify(storedValue));
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue] as const;
}
```

### useMediaQuery

```ts
// src/hooks/use-media-query.ts
import { useState, useEffect } from "react";

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(query);
    setMatches(media.matches);
    const listener = (e: MediaQueryListEvent) => setMatches(e.matches);
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, [query]);

  return matches;
}
```

## Notes

- Hooks go in `src/hooks/`
- `useDebounce` is useful for search inputs and filter fields
- `useLocalStorage` is useful for UI state (theme, sidebar)
- `useMediaQuery` is useful for responsive behavior in components
- Add project-specific hooks as you build, keeping them in the same directory