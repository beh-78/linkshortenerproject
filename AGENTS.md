# AGENTS.md - Documentation Hub

Welcome! This file is your navigation hub to all agent instruction documentation for the Link Shortener project.

## 📚 Documentation Overview

Our documentation is organized into focused, domain-specific markdown files for easy navigation and targeted guidance.

| Document | Purpose | Best For |
|----------|---------|----------|
| [**OVERVIEW.md**](docs/OVERVIEW.md) | Project overview, tech stack, structure | Understanding the project foundation |
| [**ui.instructions.md**](.github/instructions/ui.instructions.md) | shadcn/ui-only UI rules (Base UI, CLI workflow) | **Any UI work — read first** |
| [**FRONTEND.md**](docs/FRONTEND.md) | UI/React/component conventions | Building pages and components |
| [**DATABASE.md**](docs/DATABASE.md) | Drizzle ORM, schema, queries | Working with data and migrations |
| [**API.md**](docs/API.md) | Route handlers, endpoints | Creating API routes |
| [**data-fetching.instructions.md**](.github/instructions/data-fetching.instructions.md) | Server Components only, `/data` helpers | Reading/fetching data |
| [**data-mutations.instructions.md**](.github/instructions/data-mutations.instructions.md) | Server actions, Zod validation, `/data` helpers | Creating, updating, deleting data |
| [**authentication.instructions.md**](.github/instructions/authentication.instructions.md) | Clerk-only auth rules, Next.js patterns | **Any auth work — read first** |
| [**TYPESCRIPT.md**](docs/TYPESCRIPT.md) | Type safety, conventions | Writing type-safe code |
| [**COMPONENTS.md**](docs/COMPONENTS.md) | Component patterns, composition | Creating React components |
| [**FORMS.md**](docs/FORMS.md) | Form handling, server actions | Building and validating forms |
| [**PERFORMANCE.md**](docs/PERFORMANCE.md) | Optimization techniques | Improving app performance |
| [**TESTING.md**](docs/TESTING.md) | Testing strategies, patterns | Writing and running tests |
| [**TROUBLESHOOTING.md**](docs/TROUBLESHOOTING.md) | Common issues, solutions | Debugging problems |
| [**QUICK-REFERENCE.md**](docs/QUICK-REFERENCE.md) | Commands, snippets, checklists | Quick lookups during coding |
| [**CONTRIBUTING.md**](docs/CONTRIBUTING.md) | Workflow, PRs, code review | Contributing to the project |

## 🚀 Quick Start

### For New Team Members
1. Start with [OVERVIEW.md](docs/OVERVIEW.md) — understand the project
2. Read [CONTRIBUTING.md](docs/CONTRIBUTING.md) — learn our workflow
3. Use [QUICK-REFERENCE.md](docs/QUICK-REFERENCE.md) — find commands and snippets

### For Frontend Work
1. [ui.instructions.md](.github/instructions/ui.instructions.md) — all UI must use shadcn/ui components
2. [FRONTEND.md](docs/FRONTEND.md) — page and component conventions
3. [COMPONENTS.md](docs/COMPONENTS.md) — component patterns
4. [TYPESCRIPT.md](docs/TYPESCRIPT.md) — type safety
5. [FORMS.md](docs/FORMS.md) — form handling

### For Backend/Database Work
1. [DATABASE.md](docs/DATABASE.md) — schema and queries
2. [API.md](docs/API.md) — route handlers
3. [authentication.instructions.md](.github/instructions/authentication.instructions.md) — auth integration
4. [PERFORMANCE.md](docs/PERFORMANCE.md) — optimization

### For Testing & Validation
1. [TESTING.md](docs/TESTING.md) — testing patterns
2. [TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md) — common issues

## 🛠 Development Commands

```bash
npm run dev              # Start development server
npm run lint             # Run ESLint
npm run build            # Build for production
npm start                # Start production server
npx drizzle-kit generate # Generate migrations
npx drizzle-kit push     # Apply migrations
```

**See [QUICK-REFERENCE.md](docs/QUICK-REFERENCE.md) for more commands**

## 📋 Common Tasks

### I want to...

**Add a new page**
→ See [FRONTEND.md#creating-pages](docs/FRONTEND.md#creating-pages)

**Create a database table**
→ See [DATABASE.md#schema-definition](docs/DATABASE.md#schema-definition)

**Build an API endpoint**
→ See [API.md](docs/API.md)

**Fetch data**
→ See [data-fetching.instructions.md](.github/instructions/data-fetching.instructions.md)

**Create, update, or delete data**
→ See [data-mutations.instructions.md](.github/instructions/data-mutations.instructions.md)

**Implement user authentication**
→ See [authentication.instructions.md](.github/instructions/authentication.instructions.md)

**Create a form with validation**
→ See [FORMS.md](docs/FORMS.md)

**Write a React component**
→ See [COMPONENTS.md](docs/COMPONENTS.md)

**Fix a performance issue**
→ See [PERFORMANCE.md](docs/PERFORMANCE.md)

**Debug a problem**
→ See [TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md)

**Submit a PR**
→ See [CONTRIBUTING.md](docs/CONTRIBUTING.md)

## 🏗 Project Structure

```
linkshortenerproject/
├── app/                  # Next.js pages and routes
├── components/           # React components
│   └── ui/              # shadcn/ui components
├── db/                  # Database schema and client
├── lib/                 # Utilities and server actions
├── .github/instructions/ # Path-scoped agent instructions (*.instructions.md)
├── AGENTS.md            # You are here
├── README.md            # Project overview
└── package.json         # Dependencies
```

**Full structure details** → [OVERVIEW.md](docs/OVERVIEW.md#project-structure)

## 🔑 Key Principles

1. **TypeScript Strictness** — All code must be fully typed
2. **Server Components by Default** — Use client components only when needed
3. **Database Isolation** — Never import database in client components
4. **Single Source of Truth** — Schema defined once in `/db/schema.ts`
5. **Migration-Based Schema Changes** — Never modify DB manually
6. **shadcn/ui Only** — All UI uses shadcn/ui components; no custom components unless absolutely necessary ([ui.instructions.md](.github/instructions/ui.instructions.md))
7. **Tailwind CSS Styling** — No CSS modules or styled-components
8. **Clerk for Authentication** — All auth is handled by Clerk, never any other way; consult the `clerk-nextjs-patterns` skill before generating Clerk code ([authentication.instructions.md](.github/instructions/authentication.instructions.md))
9. **Performance First** — Optimize bundle size and Core Web Vitals

## 🆘 Need Help?

**Step 1:** Search this documentation
- Use Ctrl+F to search within a document
- Check the table of contents at the top of each file

**Step 2:** Check [TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md)
- Lists common issues and solutions
- Debugging tips and tricks

**Step 3:** Use [QUICK-REFERENCE.md](docs/QUICK-REFERENCE.md)
- Quick lookups for commands
- Code snippets and patterns

**Step 4:** Search the codebase
- Look for similar implementations
- Review past commits related to your issue

## 📝 Documentation Format

All documentation follows this structure:

- **Table of Contents** — Navigate to sections quickly
- **Clear Examples** — Code snippets showing correct usage
- **Best Practices** — ✅ Do and ❌ Don't sections
- **Related Links** — References to other relevant docs
- **Practical Patterns** — Real-world usage examples

## 🔄 Contributing to Documentation

Found an error or want to improve docs?

1. Create a branch: `git checkout -b docs/fix-or-improve-topic`
2. Make changes to relevant `.instructions.md` files in `/.github/instructions/`
3. Test your changes locally
4. Commit: `git commit -m "docs: improve [topic]"`
5. Push and create a PR
6. See [CONTRIBUTING.md](docs/CONTRIBUTING.md) for full workflow

## 📞 Contact & Questions

- **For project questions:** See [TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md)
- **For workflow questions:** See [CONTRIBUTING.md](docs/CONTRIBUTING.md)
- **For tech questions:** See relevant domain doc (FRONTEND, DATABASE, etc.)

---

## 🎯 Documentation Principles

Our documentation is:
- **Modular** — Each doc focuses on one domain
- **Practical** — Real code examples, not theory
- **Searchable** — Use Ctrl+F to find topics quickly
- **Linked** — Cross-references to related docs
- **Updated** — Kept in sync with code conventions
- **Accessible** — Written for agents and humans

---

**Last Updated:** December 2024
**Version:** 1.0
**Status:** Active

[Start with OVERVIEW.md →](docs/OVERVIEW.md)