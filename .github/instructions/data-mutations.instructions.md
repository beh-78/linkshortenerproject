---
applyTo: "app/**/*.{ts,tsx},components/**/*.{ts,tsx},data/**/*.ts"
---

# Data Mutations Guidelines — Server Actions Only

**Data mutations (creating, updating, and deleting data) MUST be done via Server Actions.** No other mechanism (Route Handlers, client-side `fetch`, direct DB calls from components) may be used to mutate data.

## Table of Contents

- [Hard Rules](#hard-rules)
- [Architecture](#architecture)
- [Typed Arguments](#typed-arguments)
- [Validation with Zod](#validation-with-zod)
- [Data Helper Functions](#data-helper-functions)
- [Full Example](#full-example)
- [Don'ts Checklist](#donts-checklist)
- [Related Docs](#related-docs)

## Hard Rules

1. **Server Actions only.** Every create, update, and delete goes through a Server Action (`"use server"`).
2. **Strict types for all arguments.** Every Server Action parameter must have an explicit, precise TypeScript type. **Do NOT use the `FormData` type** (or `any`/`unknown` without narrowing) for Server Action arguments — the whole point of Server Actions is end-to-end type safety.
3. **Called from Client Components.** Server Actions are invoked from Client Components (`"use client"`), e.g. in event handlers or `useTransition`.
4. **Database access via helpers in `/data`.** Server Actions call helper functions that live in the `/data` directory. Those helpers wrap Drizzle ORM queries.
5. **Never run raw SQL or touch Drizzle directly in a Server Action.** No `db.insert(...)`, `db.update(...)`, `db.delete(...)`, `sql\`...\``, and no `@/db` or `drizzle-orm` imports in action files.
6. **Validate all input with Zod.** Any data passed to a Server Action must be validated with [Zod](https://zod.dev) inside the action, before it is used.

This mirrors our data fetching rules: reads and writes both go through `/data` helpers; only the entry point differs.

## Architecture

```
Client Component  →  Server Action  →  /data helper  →  Drizzle ORM  →  DB
("use client")       ("use server")    (wraps queries)
```

| Layer | Location | Responsibility |
|-------|----------|----------------|
| Client Component | `components/`, `app/**` | Calls the action, handles pending/error/result UI |
| Server Action | `actions.ts` colocated with the route (e.g. `app/dashboard/actions.ts`) | Auth check, Zod validation, calls `/data` helpers, revalidation |
| Data helper | `/data/*.ts` | Wraps Drizzle queries; the only place that touches `@/db` |

## Typed Arguments

Pass a single, explicitly typed object (or typed primitives). Infer the type from the Zod schema so the type and the validation never drift.

```ts
// ✅ Strict, inferred from the schema
const createLinkSchema = z.object({
  url: z.url(),
  slug: z.string().min(1).max(32),
});
export type CreateLinkInput = z.infer<typeof createLinkSchema>;

export async function createLink(input: CreateLinkInput) { /* ... */ }
```

```ts
// ❌ Loses type safety
export async function createLink(formData: FormData) { /* ... */ }
export async function createLink(input: any) { /* ... */ }
```

## Validation with Zod

Types are compile-time only and Server Actions are public endpoints, so **always** re-validate at runtime with Zod using `safeParse` and return a typed result instead of throwing for expected failures.

```ts
const result = createLinkSchema.safeParse(input);
if (!result.success) {
  return { success: false, error: z.flattenError(result.error) } as const;
}
```

Define the schema next to the action; export the inferred type for Client Components to use.

## Data Helper Functions

Helpers in `/data` wrap Drizzle queries, take plain typed arguments, and contain no auth, validation, or request logic.

```ts
// data/links.ts
import db from "@/db";
import { links } from "@/db/schema";
import { and, eq } from "drizzle-orm";

export async function insertLink(values: { userId: string; url: string; slug: string }) {
  const [link] = await db.insert(links).values(values).returning();
  return link;
}

export async function deleteLink(params: { id: number; userId: string }) {
  await db.delete(links).where(and(eq(links.id, params.id), eq(links.userId, params.userId)));
}
```

Scope updates and deletes by the session's `userId` (see [authentication.instructions.md](./authentication.instructions.md)) so users can only modify their own rows.

## Full Example

```ts
// app/dashboard/actions.ts
"use server";

import { auth } from "@clerk/nextjs/server";
import { updateTag } from "next/cache";
import { z } from "zod";
import { insertLink } from "@/data/links";

const createLinkSchema = z.object({
  url: z.url(),
  slug: z.string().min(1).max(32),
});
export type CreateLinkInput = z.infer<typeof createLinkSchema>;

export async function createLink(input: CreateLinkInput) {
  const { isAuthenticated, userId } = await auth();
  if (!isAuthenticated) throw new Error("Unauthorized");

  const parsed = createLinkSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: z.flattenError(parsed.error) } as const;
  }

  const link = await insertLink({ ...parsed.data, userId }); // userId from the session, never from input
  updateTag(`user-${userId}`);
  return { success: true, data: link } as const;
}
```

```tsx
// components/create-link-form.tsx
"use client";

import { createLink, type CreateLinkInput } from "@/app/dashboard/actions";

// call `await createLink({ url, slug })` from an event handler / transition
```

## Don'ts Checklist

- ❌ Don't mutate data from Route Handlers, `fetch` calls, or Server Components
- ❌ Don't use `FormData` (or `any`) as a Server Action argument type
- ❌ Don't skip Zod validation, even when the arguments are typed
- ❌ Don't write Drizzle queries or raw SQL inside a Server Action
- ❌ Don't import `@/db` or `drizzle-orm` outside `/data` helpers (and the schema/client in `/db`)
- ❌ Don't accept `userId` as an action argument — read it from `auth()`
- ❌ Don't skip the auth check at the start of every action

## Related Docs

- [authentication.instructions.md](./authentication.instructions.md) — auth checks in Server Actions
- [db/AGENTS.md](../../db/AGENTS.md) — Drizzle and schema conventions
- [AGENTS.md](../../AGENTS.md) — documentation hub
