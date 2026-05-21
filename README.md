# React Next.js TypeScript Template

A minimal, production-ready starter template for building full-stack React applications with TypeScript, Next.js, and modern tooling.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## What's Included

**Core Stack:**

- Next.js 14+ (App Router)
- TypeScript 5+ (strict mode)
- Tailwind CSS with dark mode
- Zustand (client state)
- Radix UI + class-variance-authority (UI primitives)
- Sonner (toasts)
- Lucide React (icons)

**Tooling:**

- ESLint + Prettier + lint-staged
- Husky + commitlint (Conventional Commits)
- GitHub Actions CI (lint, typecheck, build)

## Project Structure

```
src/
├── app/              # Next.js App Router (pages, layouts)
├── components/
│   ├── ui/           # Base UI primitives (Button, Input, Card)
│   ├── layout/       # Header, Sidebar
│   └── common/       # ErrorBoundary, Skeleton, EmptyState
├── hooks/            # Shared hooks (debounce, local storage, media query)
├── lib/              # Utilities (cn, formatBytes, formatDate)
└── stores/           # Zustand stores
```

## Building a Project

This template uses a **composable spec system** — small, reusable documentation modules that are assembled per-project rather than hardcoded.

1. **Define your project** — edit `docs/project_prompt.md` with your requirements
2. **Select a project type** — `full-stack-multi-user` (auth + db + state + forms) or `frontend-only` (state + persistence + ui + hooks)
3. **Implement the modules** — read the selected modules in `docs/modules/` and follow the implementation checklists

See [react-nextjs-typescript-v5.md](../react-nextjs-typescript-v5.md) for the full spec system documentation.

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
