---
applyTo: "app/**/*.tsx,components/**/*.tsx,app/globals.css"
---

# UI Guidelines — shadcn/ui Only

**All UI in this app MUST be built with shadcn/ui components.** Do not create a custom component unless it is absolutely necessary (see [When a custom component is allowed](#when-a-custom-component-is-allowed)).

> These rules are derived from the official shadcn skill (`pnpm dlx skills add shadcn/ui`, source: [shadcn-ui/ui `skills/shadcn`](https://github.com/shadcn-ui/ui/tree/main/skills/shadcn)). When in doubt, the CLI docs (`npx shadcn@latest docs <component>`) are the source of truth, not memory.

## Table of Contents

- [Project Configuration](#project-configuration)
- [Principles](#principles)
- [Workflow](#workflow)
- [Critical Rules](#critical-rules)
- [Base UI vs Radix](#base-ui-vs-radix-this-project-uses-base-ui)
- [Component Selection](#component-selection)
- [When a custom component is allowed](#when-a-custom-component-is-allowed)
- [Don'ts Checklist](#donts-checklist)

## Project Configuration

From [components.json](../../components.json) (verify with `npx shadcn@latest info --json`):

| Setting | Value |
|---------|-------|
| Style | `base-nova` |
| Primitive library (`base`) | **Base UI** (`@base-ui/react`), **not Radix** |
| Framework | Next.js App Router (`rsc: true`) |
| Tailwind | v4 — CSS variables in `app/globals.css` (no `tailwind.config`) |
| Icons | `lucide-react` |
| Aliases | `@/components`, `@/components/ui`, `@/lib/utils`, `@/lib`, `@/hooks` |
| Class merging | `cn()` from `@/lib/utils` |

shadcn components live in `components/ui/` as source code we own. They are added with the CLI, never hand-written from scratch.

## Principles

1. **Use existing components first.** Check installed components in `components/ui/`, then `npx shadcn@latest search`, before writing any markup.
2. **Compose, don't reinvent.** Settings page = `Tabs` + `Card` + form controls. Dashboard = `Sidebar` + `Card` + `Chart` + `Table`.
3. **Use built-in variants before custom styles.** `variant="outline"`, `size="sm"`, etc.
4. **Use semantic colors.** `bg-primary`, `text-muted-foreground` — never raw values like `bg-blue-500`.

## Workflow

1. **Check what's installed** — list `components/ui/` (or run `npx shadcn@latest info`). Don't import components that haven't been added; don't re-add ones that exist.
2. **Find components** — `npx shadcn@latest search <query>`.
3. **Read the docs before coding** — `npx shadcn@latest docs <component>` returns doc/example URLs; fetch them. Don't guess APIs.
4. **Install** — `npx shadcn@latest add <component>`. The registry is `@shadcn` (configured in `components.json`); don't pull from other registries unless the user names one.
5. **Review what was added** — read the generated files; confirm imports resolve, sub-components are complete, and the rules below are followed. Icons must come from `lucide-react`.
6. **Updating an existing component** — preview with `npx shadcn@latest add <component> --dry-run` and `--diff <file>`. Never use `--overwrite` without explicit user approval.
7. **Never fetch component source from GitHub by hand** — always use the CLI.

Run CLI commands with `npx shadcn@latest ...` (this project uses npm).

## Critical Rules

### Styling & Tailwind

- `className` is for **layout** (margins, width, flex/grid placement), not for restyling a component's colors or typography.
- No `space-x-*` / `space-y-*`. Use `flex` + `gap-*` (`flex flex-col gap-4`).
- Use `size-*` when width and height are equal (`size-10`, not `w-10 h-10`).
- Use the `truncate` shorthand.
- No manual `dark:` color overrides — semantic tokens already handle dark mode.
- Use `cn()` for conditional classes; no template-literal ternaries.
- No manual `z-index` on overlays (`Dialog`, `Sheet`, `Popover`, …) — they manage stacking.
- Tailwind only — no CSS modules, styled-components, or inline `style` for design.

### Forms & Inputs

- Form layout is `FieldGroup` + `Field` (`FieldLabel`, `FieldDescription`, `FieldError`). Never raw `div` + `space-y-*`/`grid gap-*`.
- Inside `InputGroup`, use `InputGroupInput` / `InputGroupTextarea` (not raw `Input`/`Textarea`). Buttons inside inputs use `InputGroup` + `InputGroupAddon`.
- Option sets of 2–7 choices use `ToggleGroup`, not a loop of `Button`s with manual active state.
- Group related checkboxes/radios with `FieldSet` + `FieldLegend`.
- Validation: `data-invalid` on `Field`, `aria-invalid` on the control. Disabled: `data-disabled` on `Field`, `disabled` on the control.

```tsx
<FieldGroup>
  <Field data-invalid>
    <FieldLabel htmlFor="url">Destination URL</FieldLabel>
    <Input id="url" aria-invalid />
    <FieldDescription>Enter a valid URL.</FieldDescription>
  </Field>
</FieldGroup>
```

See also [FORMS.md](./FORMS.md).

### Component Structure

- Items always go inside their group: `SelectItem` → `SelectGroup`, `DropdownMenuItem` → `DropdownMenuGroup`, `CommandItem` → `CommandGroup`.
- `Dialog`, `Sheet`, `Drawer` (and `AlertDialog`) always need a title (`DialogTitle`, …). Use `className="sr-only"` if it should be visually hidden.
- Use full `Card` composition: `CardHeader` / `CardTitle` / `CardDescription` / `CardContent` / `CardFooter`.
- `Button` has no `isPending`/`isLoading` — compose with `Spinner` + `data-icon` + `disabled`.
- `TabsTrigger` must be inside `TabsList`.
- `Avatar` always includes `AvatarFallback`.

### Use Components, Not Custom Markup

| Instead of… | Use |
|-------------|-----|
| Styled `div` callout | `Alert` |
| Custom empty-state markup | `Empty` |
| `<hr>` / `div` with `border-t` | `Separator` |
| `animate-pulse` divs | `Skeleton` |
| Styled `span` pill/tag | `Badge` |
| Custom spinner | `Spinner` |
| Custom toast/notification | `toast` component (Base UI: `toast.add()`) |

### Icons

- Icons come from `lucide-react`.
- Icons inside `Button` use `data-icon="inline-start"` / `"inline-end"`.
- **No sizing classes on icons inside components** (`size-4`, `w-4 h-4`) — the component sizes them.
- Pass icons as component objects (`icon={CheckIcon}`), not string keys.

```tsx
<Button>
  <SearchIcon data-icon="inline-start" />
  Search
</Button>
```

## Base UI vs Radix (this project uses Base UI)

Most shadcn examples online use Radix. **Translate them to Base UI:**

- **Custom triggers use `render`, not `asChild`.** Don't wrap triggers in extra elements.

  ```tsx
  <DialogTrigger render={<Button />}>Open</DialogTrigger>
  ```

  Applies to `DialogTrigger`, `SheetTrigger`, `AlertDialogTrigger`, `DropdownMenuTrigger`, `PopoverTrigger`, `TooltipTrigger`, `CollapsibleTrigger`, `*Close`, `NavigationMenuLink`, `BreadcrumbLink`, `SidebarMenuButton`, `Badge`, `Item`.

- **When `render` turns a button into a non-button element (`<a>`, `<span>`), add `nativeButton={false}`:**

  ```tsx
  <Button render={<a href="/docs" />} nativeButton={false}>Read the docs</Button>
  ```

  For Next.js navigation use `render={<Link href="/…" />}` with `nativeButton={false}`.

- **`Select` requires an `items` prop on the root** (placeholder is an item with `value: null`); render `SelectItem`s from the same array inside a `SelectGroup`.
- **`ToggleGroup`** uses `multiple` (boolean), not `type="single" | "multiple"`.
- **`Slider`/`Accordion`** differ too — read `npx shadcn@latest docs <component>` before using.
- **Toasts** use the `toast` component (`toast.add()`), not `sonner`.

## Component Selection

| Need | Use |
|------|-----|
| Button/action | `Button` (+ variant) |
| Form inputs | `Input`, `Textarea`, `Select`, `Combobox`, `Switch`, `Checkbox`, `RadioGroup`, `Slider`, `InputOTP` |
| Toggle between 2–5 options | `ToggleGroup` + `ToggleGroupItem` |
| Data display | `Table`, `Card`, `Badge`, `Avatar` |
| Navigation | `Sidebar`, `NavigationMenu`, `Breadcrumb`, `Tabs`, `Pagination` |
| Overlays | `Dialog` (modal), `Sheet` (side panel), `Drawer` (bottom), `AlertDialog` (confirmation) |
| Feedback | `toast`, `Alert`, `Progress`, `Skeleton`, `Spinner` |
| Menus | `DropdownMenu`, `ContextMenu`, `Menubar` |
| Tooltips/info | `Tooltip`, `HoverCard`, `Popover` |
| Layout | `Card`, `Separator`, `Resizable`, `ScrollArea`, `Accordion`, `Collapsible` |
| Empty states | `Empty` |
| Command palette | `Command` inside `Dialog` |

## When a custom component is allowed

A custom component is allowed **only if all of these hold**:

1. No shadcn component (or composition of shadcn components) can do the job — confirmed with `npx shadcn@latest search`.
2. It is a **composition of shadcn components** (e.g. a `LinkCard` built from `Card`, `Badge`, `Button`), not a re-implementation of primitives.
3. It lives in `components/` (never inside `components/ui/`, which is reserved for CLI-installed shadcn code) and follows every rule above.
4. The reason is stated in the PR/commit description.

Composition for reuse (e.g. extracting a repeated form) is fine; hand-rolling buttons, inputs, dialogs, cards, badges, etc. is not.

## Don'ts Checklist

- ❌ Raw `<button>`, `<input>`, `<select>`, `<textarea>`, `<table>`, `<hr>` for UI — use the shadcn equivalent
- ❌ Hand-writing or editing generated `components/ui/*` files to change look/feel without need — prefer variants, props, and `className` for layout
- ❌ Raw color values (`bg-blue-500`, `text-[#333]`) or manual `dark:` colors
- ❌ `space-x-*` / `space-y-*`
- ❌ `asChild` (Radix API) — use `render`
- ❌ Importing a shadcn component that hasn't been installed
- ❌ Sizing classes on icons inside components
- ❌ Custom modals/dropdowns/tooltips/toasts built from `div`s

## Related Docs

- [FRONTEND.md](./FRONTEND.md) · [COMPONENTS.md](./COMPONENTS.md) · [FORMS.md](./FORMS.md) · [TYPESCRIPT.md](./TYPESCRIPT.md)
- [shadcn/ui docs](https://ui.shadcn.com/docs) · [CLI](https://ui.shadcn.com/docs/cli) · [Skills](https://ui.shadcn.com/docs/skills)
