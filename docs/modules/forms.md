# Module: Forms

Implements form handling with React Hook Form and Zod validation.

## What This Module Provides

- React Hook Form setup with Zod resolver
- Reusable form components with validation
- Zod schema definitions for forms
- Error display patterns
- Async form submission handling
- Form loading and disabled states

## Implementation Checklist

- [ ] Install React Hook Form and Zod
- [ ] Create Zod schemas for each form
- [ ] Set up React Hook Form with `@hookform/resolvers/zod`
- [ ] Create form components with validation
- [ ] Add error display and loading states
- [ ] Implement async submission with mutation hooks

## Key Files Created

```
src/
├── schemas/
│   ├── contact-form.ts      # Zod schema for contact form
│   └── login-form.ts        # Zod schema for login form
└── components/
    └── forms/
        └── contact-form.tsx # Form component with RHF + Zod
```

## Dependencies

```bash
npm install @hookform/resolvers/zod react-hook-form zod
```

## Schema Example

```ts
// src/schemas/contact-form.ts
import { z } from "zod";

export const contactFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  company: z.string().optional(),
  notes: z.string().optional(),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;
```

## Form Component Example

```tsx
// src/components/forms/contact-form.tsx
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { contactFormSchema, type ContactFormValues } from "@/schemas/contact-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ContactForm() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
  });

  const onSubmit = async (data: ContactFormValues) => {
    await fetch("/api/contacts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <Input {...register("name")} placeholder="Name" />
        {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
      </div>
      <div>
        <Input {...register("email")} placeholder="Email" />
        {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
      </div>
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Saving..." : "Save"}
      </Button>
    </form>
  );
}
```

## Notes

- Keep Zod schemas in `src/schemas/`, not inline in components
- Use `z.infer` to derive TypeScript types from schemas
- Always show loading and disabled states during submission
- Handle async errors and display them to the user