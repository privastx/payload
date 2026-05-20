# Module: Client-Side Persistence

Implements client-side data persistence using IndexedDB and localStorage.

## What This Module Provides

- IndexedDB wrapper using `idb` for structured data storage
- localStorage hooks for simple key-value pairs
- Persistence patterns for offline-first apps
- Data sync strategies (when to use IndexedDB vs localStorage)

## Implementation Checklist

- [ ] Install `idb`
- [ ] Create IndexedDB database helper (`src/lib/db.ts`)
- [ ] Create localStorage hook (`src/hooks/use-local-storage.ts`)
- [ ] Implement persistence for app data (requests, collections, etc.)
- [ ] Add fallback strategies (localStorage for small data, IndexedDB for larger)

## Key Files Created

```
src/
├── lib/
│   └── db.ts                # IndexedDB helper using idb
└── hooks/
    └── use-local-storage.ts # localStorage hook
```

## Dependencies

```bash
npm install idb
```

## IndexedDB Example

```ts
// src/lib/db.ts
import { openDB, IDBPDatabase } from "idb";

const DB_NAME = "api-forge-db";
const DB_VERSION = 1;

export async function getDB(): Promise<IDBPDatabase> {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains("requests")) {
        db.createObjectStore("requests", { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains("collections")) {
        db.createObjectStore("collections", { keyPath: "id" });
      }
    },
  });
}

export async function saveRequest(request: any) {
  const db = await getDB();
  await db.put("requests", request);
}

export async function getRequests() {
  const db = await getDB();
  return db.getAll("requests");
}

export async function deleteRequest(id: string) {
  const db = await getDB();
  await db.delete("requests", id);
}
```

## localStorage Hook Example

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

## When to Use Which

| Storage | Use For | Example |
|---------|---------|---------|
| localStorage | Small key-value data, UI state | Theme preference, sidebar state |
| IndexedDB | Structured data, larger payloads | Saved requests, collections, environments |

## Notes

- `idb` is a lightweight wrapper around the native IndexedDB API
- Always check `typeof window !== "undefined"` for SSR safety
- localStorage is synchronous and limited to ~5MB
- IndexedDB is asynchronous and can store much larger data
- For the API client app: use IndexedDB for requests/collections, localStorage for theme/UI state