---
applyTo: "app/**/*.{ts,tsx},components/**/*.{ts,tsx},data/**/*.ts"
---

# Data Fetching Guidelines — Server Components Only

**Data fetching (reading data) MUST be done in Server Components, via helper functions in the `/data` directory.** No other mechanism may be used to read data.

## Table of Contents

- [Hard Rules](#hard-rules)
- [Architecture](#architecture)
- [Data Helper Functions](#data-helper-functions)
- [Calling Helpers from Server Components](#calling-helpers-from-server-components)
- [Passing Data to Client Components](#passing-data-to-client-components)
- [Don'ts Checklist](#donts-checklist)
- [Related Docs](#related-docs)

## Hard Rules

1. **Server Components only.** Every read happens inside a Server Component (an `async` component with no `"use client"` directive).
2. **No other fetching mechanism.** Do NOT fetch data via Route Handlers, client-side `fetch`, `useEffect`, SWR/React Query, or Server Actions. (Server Actions are for mutations — see [data-mutations.instructions.md](./data-mutations.instructions.md).)
3. **Database access via helpers in `/data`.** Server Components call helper functions that live in the `/data` directory. Those helpers wrap Drizzle ORM queries.
4. **Never run raw SQL or touch Drizzle directly in a Server Component.** No `db.select(...)`, `db.query...`, `sql\`...\``, and no `@/db` or `drizzle-orm` imports in components or pages.
5. **Helpers are called only from Server Components.** Never import a `/data` helper into a Client Component (`"use client"`).
6. **Scope user data by `userId`.** Helpers returning user-owned rows take the `userId` from the session (see [authentication.instructions.md](./authentication.instructions.md)) and filter by it, so users can only read their own data.

## Architecture

```
Server Component  →  /data helper  →  Drizzle ORM  →  DB
(async, no          (wraps queries)
 "use client")
```

| Layer | Location | Responsibility |
|-------|----------|----------------|
| Server Component | `app/**`, `components/` | Auth check, calls `/data` helpers, renders the result |
| Data helper | `/data/*.ts` | Wraps Drizzle queries; the only place (besides `/db`) that touches `@/db` |

## Data Helper Functions

Helpers take plain, explicitly typed arguments, return typed data, and contain no auth, validation, or request logic. Group them by entity (e.g. `data/links.ts`).

```ts
// data/links.ts
import db from "@/db";
import { links } from "@/db/schema";
import { desc, eq } from "drizzle-orm";

export async function getLinksByUserId(userId: string) {
  return db
    .select()
    .from(links)
    .where(eq(links.userId, userId))
    .orderBy(desc(links.createdAt));
}
```

Prefer selecting only the columns a page needs, and return plain serializable objects.

## Calling Helpers from Server Components

Get the `userId` from Clerk's `auth()` in the component, then pass it to the helper.

```tsx
// app/dashboard/page.tsx
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getLinksByUserId } from "@/data/links";

export default async function DashboardPage() {
  const { isAuthenticated, userId } = await auth();
  if (!isAuthenticated) redirect("/");

  const links = await getLinksByUserId(userId);

  return (
    <ul>
      {links.map((link) => (
        <li key={link.id}>{link.slug}</li>
      ))}
    </ul>
  );
}
```

With Cache Components enabled, wrap request-time data access in `<Suspense>` as described in [authentication.instructions.md](./authentication.instructions.md#cache-components--suspense).

## Passing Data to Client Components

If a Client Component needs data, fetch it in a parent Server Component and pass it down as props. Never fetch from inside the Client Component.

```tsx
// Server Component
const links = await getLinksByUserId(userId);
return <LinksTable links={links} />;
```

## Don'ts Checklist

- ❌ Don't fetch data in Client Components (`useEffect`, `fetch`, SWR, React Query)
- ❌ Don't fetch data through Route Handlers or Server Actions
- ❌ Don't write Drizzle queries or raw SQL inside Server Components or pages
- ❌ Don't import `@/db` or `drizzle-orm` outside `/data` helpers (and the schema/client in `/db`)
- ❌ Don't import `/data` helpers into Client Components
- ❌ Don't accept `userId` from the client — read it from `auth()`
- ❌ Don't return another user's rows — always filter user-owned data by `userId`

## Related Docs

- [data-mutations.instructions.md](./data-mutations.instructions.md) — writes via Server Actions (same `/data` helper rule)
- [authentication.instructions.md](./authentication.instructions.md) — `auth()` and user scoping
- [db/AGENTS.md](../../db/AGENTS.md) — Drizzle and schema conventions
- [AGENTS.md](../../AGENTS.md) — documentation hub
