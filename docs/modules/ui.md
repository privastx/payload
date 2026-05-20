# Module: UI Component System

Implements the base UI component system using Tailwind CSS, Radix UI, and class-variance-authority.

## What This Module Provides

- Base UI primitives (Button, Input, Card)
- Layout components (Header, Sidebar)
- Common components (ErrorBoundary, Skeleton, EmptyState)
- Dark mode support
- Responsive design patterns
- Accessibility basics

## Implementation Checklist

- [ ] Install UI dependencies (Radix UI, CVA, clsx, tailwind-merge, sonner, lucide-react)
- [ ] Set up Tailwind config with CSS variables for theming
- [ ] Create base UI components in `src/components/ui/`
- [ ] Create layout components in `src/components/layout/`
- [ ] Create common components in `src/components/common/`
- [ ] Set up dark mode toggle and theme store
- [ ] Add error boundaries and loading states

## Key Files Created

```
src/
├── components/
│   ├── ui/
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   └── card.tsx
│   ├── layout/
│   │   ├── header.tsx
│   │   └── sidebar.tsx
│   └── common/
│       ├── error-boundary.tsx
│       ├── skeleton-loader.tsx
│       └── empty-state.tsx
└── app/
    └── globals.css          # CSS variables for theming
```

## Dependencies

```bash
npm install @radix-ui/react-slot @radix-ui/react-dialog @radix-ui/react-toast
npm install class-variance-authority clsx tailwind-merge sonner lucide-react
```

## Notes

- Base UI components go in `src/components/ui/`
- Layout components go in `src/components/layout/`
- Common reusable components go in `src/components/common/`
- CSS variables enable dark mode via `darkMode: "class"` in Tailwind
- All UI components should be accessible (ARIA labels, keyboard navigation)