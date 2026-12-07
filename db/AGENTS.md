# Database (Drizzle + Neon)

- Define all tables in `schema.ts`; `drizzle.config.ts` points at it.
- Import the client as `import db from "@/db"`; do not create additional `drizzle()` instances.
- Use the `neon-http` driver only (no transactions); don't switch to `pg`/`postgres` without discussion.
- After changing `schema.ts`, run `npx drizzle-kit generate` and commit the generated `drizzle/` migration.
- Query only from server code (server components, route handlers, server actions); never import `@/db` in a client component.
