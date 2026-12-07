---
applyTo: "app/**/*.{ts,tsx},components/**/*.{ts,tsx},data/**/*.ts,lib/**/*.ts,proxy.ts"
---

# Authentication Guidelines — Clerk Only

**All authentication and authorization in this app is handled by [Clerk](https://clerk.com) (`@clerk/nextjs`).** Auth MUST NOT be handled any other way.

> **Before generating ANY Clerk-related code, consult the Clerk Next.js patterns skill (`clerk-nextjs-patterns`, source: [clerk/skills](https://github.com/clerk/skills/tree/main/skills/clerk-nextjs-patterns)).** The skill and Clerk's docs are the source of truth, not memory. The rules below summarize how that skill applies to this project.

## Table of Contents

- [Project Configuration](#project-configuration)
- [Hard Rules](#hard-rules)
- [Server vs Client](#server-vs-client)
- [Route Protection](#route-protection)
- [Cache Components & Suspense](#cache-components--suspense)
- [Server Actions](#server-actions)
- [Route Handlers (API)](#route-handlers-api)
- [Conditional Rendering](#conditional-rendering)
- [Linking Users to Database Rows](#linking-users-to-database-rows)
- [Caching User Data](#caching-user-data)
- [Common Pitfalls](#common-pitfalls)
- [Don'ts Checklist](#donts-checklist)
- [Related Docs](#related-docs)

## Project Configuration

| Setting | Value |
|---------|-------|
| SDK | `@clerk/nextjs` v7 (Core 3 — `<Show>`, `isAuthenticated`, `sessionStatus` are available) |
| Framework | Next.js 16 App Router |
| Cache Components | **Enabled** (`cacheComponents: true` in [next.config.ts](../../next.config.ts)) |
| Middleware file | `proxy.ts` at the project root (Next.js 16 — not `middleware.ts`) |
| Env vars | `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` (in `.env`, never commit real values or log them) |

## Hard Rules

1. **Clerk is the only auth mechanism.** No NextAuth/Auth.js, no custom JWT/session/cookie handling, no hand-rolled password or OAuth flows, no manual `verifyToken`/`jsonwebtoken` verification.
2. **Never store or manage credentials ourselves.** No `users.password` columns, no custom login/sign-up forms that bypass Clerk. Use Clerk's prebuilt components (`<SignIn />`, `<SignUp />`, `<UserButton />`) or Clerk hooks.
3. **Identity = Clerk `userId`.** Use it as the owner key in the database (see [Linking Users to Database Rows](#linking-users-to-database-rows)). Never trust a user ID sent by the client (form fields, query params, request bodies).
4. **Always `await auth()`** from `@clerk/nextjs/server` on the server. It is async.
5. **Protect each resource where it runs** — every page, Route Handler, and Server Action performs its own check. A check in a layout or in `proxy.ts` is never a substitute.
6. **Auth UI must be shadcn/ui-compatible** — wrap/position Clerk components using shadcn primitives per [ui.instructions.md](./ui.instructions.md); don't build custom replacements for Clerk components.

## Server vs Client

Different environments use different APIs — never mix them.

| Environment | Import from | API |
|-------------|-------------|-----|
| Server Components, Route Handlers, Server Actions | `@clerk/nextjs/server` | `await auth()`, `await currentUser()` |
| Client Components (`'use client'`) | `@clerk/nextjs` | `useAuth()`, `useUser()`, `useSession()` |

```tsx
// Server
import { auth, currentUser } from "@clerk/nextjs/server";

const { isAuthenticated, userId } = await auth(); // MUST await
```

```tsx
// Client
"use client";
import { useUser } from "@clerk/nextjs";

const { isLoaded, isSignedIn, user } = useUser();
```

Prefer Server Components for reading auth data; use client hooks only for interactivity (e.g. sign-out, token fetching).

## Route Protection

- `proxy.ts` contains a **bare** `clerkMiddleware()` so Clerk can read the session. It does **not** decide which routes need auth.
- **Do not use `createRouteMatcher`** (deprecated in `@clerk/nextjs` 7). If it already exists in the project, leave it working but don't add more.
- Keep the `config.matcher` block, including `'/(api|trpc)(.*)'`; without it `auth()` has no session on API routes.

```ts
// proxy.ts
import { clerkMiddleware } from "@clerk/nextjs/server";

export default clerkMiddleware();

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
```

Protect pages by calling `await auth.protect()` at the top, and add a `loading.tsx` next to the page (required with Cache Components):

```tsx
// app/dashboard/page.tsx
import { auth } from "@clerk/nextjs/server";

export default async function DashboardPage() {
  await auth.protect(); // redirects signed-out users to sign-in
  return <h1>Dashboard</h1>;
}
```

```tsx
// app/dashboard/loading.tsx
export default function Loading() {
  return <p>Loading...</p>;
}
```

Deliberately public pages (e.g. the landing page, and the short-link redirect route that serves visitors) need no check. Webhook routes authenticate with Clerk's `verifyWebhook()` instead of a user session.

## Cache Components & Suspense

`cacheComponents: true` makes `next build` fail when request data is read outside a `<Suspense>` boundary. Therefore:

- Any Server Component calling `auth()` or `currentUser()` to render data goes in an **async child wrapped in `<Suspense>`**; keep the default-exported page synchronous.
- A page that gates its whole render with `auth.protect()` / `redirect()` stays as-is and gets a `loading.tsx`.
- Server-rendered `<Show>` must be wrapped in `<Suspense>`.
- Keep `<ClerkProvider>` and static layout **outside** the Suspense boundary so they can be prerendered. In a header, use one `<Suspense>` inside `<header>` around the signed-in/signed-out blocks.
- Catch-all `<SignIn />`, `<SignUp />`, `<UserProfile />` pages must be wrapped in `<Suspense>`.
- **Never call `auth()` or `currentUser()` inside `'use cache'`.** Read the ID outside and pass it in as an argument.

Use `next build --debug-prerender` to list every failing route.

```tsx
import { auth, currentUser } from "@clerk/nextjs/server";
import { Suspense } from "react";

async function Welcome() {
  const { isAuthenticated } = await auth();
  if (!isAuthenticated) return <p>Please sign in</p>;
  const user = await currentUser();
  return <h1>Welcome, {user?.firstName}!</h1>;
}

export default function Page() {
  return (
    <Suspense>
      <Welcome />
    </Suspense>
  );
}
```

## Server Actions

Server Actions are public endpoints. **Always verify auth at the start**, and derive the user from the session — never from arguments.

```ts
"use server";
import { auth } from "@clerk/nextjs/server";

export async function createLink(input: CreateLinkInput) {
  const { isAuthenticated, userId } = await auth();
  if (!isAuthenticated) throw new Error("Unauthorized");

  // validate input with Zod, then write with `userId` from the session
}
```

See [data-mutations.instructions.md](./data-mutations.instructions.md) for the full Server Action rules (typed arguments, Zod, `/data` helpers).

`await auth.protect()` is also valid at the top of an action (returns `401` for signed-out requests).

## Route Handlers (API)

Use status codes correctly: **401** = not signed in, **403** = signed in but lacks permission.

```ts
import { auth } from "@clerk/nextjs/server";

export async function GET() {
  const { isAuthenticated, userId } = await auth();
  if (!isAuthenticated) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  // query data scoped to userId
  return Response.json({ userId });
}
```

Use `await auth.protect()` instead only if a `404` for signed-out requests is acceptable. Scope every query by the session's `userId` so users can only access their own rows.

## Conditional Rendering

Use `<Show>` (Core 3) — not the legacy `<SignedIn>` / `<SignedOut>`:

```tsx
import { Show, SignInButton, UserButton } from "@clerk/nextjs";
import { Suspense } from "react";

<header>
  <Suspense>
    <Show when="signed-out">
      <SignInButton />
    </Show>
    <Show when="signed-in">
      <UserButton />
    </Show>
  </Suspense>
</header>;
```

UI hiding is cosmetic only; the server-side check is what enforces access. For authorization prefer `{ feature }` / `{ permission }` over `{ role }`.

## Linking Users to Database Rows

- Store Clerk's `userId` (a string, e.g. `user_2abc…`) in a `userId` text column on user-owned tables. Do not create a separate password/credential table.
- Always filter and write using the `userId` from `await auth()` on the server.
- To mirror Clerk users/orgs into the DB, use Clerk webhooks (`clerk-webhooks` skill), verified with `verifyWebhook()`.

See [DATABASE.md](./DATABASE.md) and [db/AGENTS.md](../../db/AGENTS.md) for schema and query conventions.

## Caching User Data

Cache entries MUST be scoped by `userId`/`orgId` to prevent leaking data between users. Read the ID outside the cached function and pass it in so it becomes part of the cache key:

```tsx
import { cacheLife, cacheTag } from "next/cache";

async function getUserLinks(userId: string) {
  "use cache";
  cacheTag(`user-${userId}`);
  cacheLife("minutes");
  // query by userId
}
```

After mutations, revalidate with `updateTag(`user-${userId}`)` from a Server Action.

## Common Pitfalls

| Symptom | Cause | Fix |
|---------|-------|-----|
| `userId` is `undefined` on the server | Missing `await` | `await auth()` |
| Auth not working on API routes | Missing matcher | Keep `'/(api\|trpc)(.*)'` in `proxy.ts` |
| `next build`: "uncached or runtime data during prerendering" | `auth()`/`currentUser()`/server `<Show>` outside `<Suspense>` | Wrap in `<Suspense>` or add `loading.tsx` |
| Cache serves the wrong user's data | `userId` not in the cache key | Pass `userId` as an argument to the `'use cache'` function |
| Mutations bypass auth | Unprotected Server Action | Check `auth()` at the start of the action |
| Wrong HTTP error code | 401/403 confused | 401 = not signed in, 403 = no permission |

## Don'ts Checklist

- ❌ Don't use any auth library or approach other than Clerk
- ❌ Don't generate Clerk code from memory — consult the `clerk-nextjs-patterns` skill first
- ❌ Don't call `auth()` without `await`
- ❌ Don't import `@clerk/nextjs/server` in Client Components
- ❌ Don't use `createRouteMatcher` or put route-protection logic in `proxy.ts`
- ❌ Don't rely on layout checks or `<Show>` alone to protect data
- ❌ Don't accept a `userId` from the client for ownership/authorization
- ❌ Don't call `auth()`/`currentUser()` inside `'use cache'`
- ❌ Don't use `<SignedIn>`/`<SignedOut>` (use `<Show>`)
- ❌ Don't hard-code or log Clerk keys; keep them in `.env`

## Related Docs

- [OVERVIEW.md](./OVERVIEW.md) — project overview
- [ui.instructions.md](./ui.instructions.md) — shadcn/ui rules for auth UI placement
- [DATABASE.md](./DATABASE.md) — storing `userId` on user-owned rows
- [API.md](./API.md) — Route Handler conventions
- [Clerk Next.js SDK docs](https://clerk.com/docs/reference/nextjs/overview)
