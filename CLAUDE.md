# Kubeconfig Viewer

Local Next.js app to view, rename, and delete Kubernetes contexts from `~/.kube/config`.

## Commands

- `bun dev` — start dev server
- `bun run build` — production build
- `bun run lint` — run ESLint

## Stack

- **Runtime**: Bun
- **Framework**: Next.js 16 (App Router, Server Components, Server Actions)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS v4, shadcn/ui (New York style)
- **Font**: JetBrains Mono (monospace-first)
- **YAML**: js-yaml for kubeconfig parsing

## Project Structure

```
src/
  actions/kubeconfig-actions.ts  — server actions (getKubeConfig, deleteContext, renameContext)
  lib/types.ts                   — KubeConfig interfaces and ContextTableRow
  lib/kubeconfig.ts              — server-only I/O (read, save, backup, parse ARNs)
  lib/utils.ts                   — cn() helper
  components/kubeconfig-table.tsx — main client table component
  components/rename-dialog.tsx    — rename confirmation dialog
  components/delete-dialog.tsx    — delete confirmation dialog
  components/ui/                  — shadcn/ui primitives (do not edit directly)
  app/layout.tsx                  — root layout with Toaster
  app/page.tsx                    — server component entry point
  app/globals.css                 — theme variables, animations, textures
```

## Architecture

- **Server actions over API routes**: all mutations go through `src/actions/kubeconfig-actions.ts`
- **Backup before every write**: `saveKubeConfig()` creates `~/.kube/config.backup.<timestamp>` automatically
- **Context-centric**: only context names are renamed, never cluster/user entries (they may be shared)
- **Delete cleanup**: removing a context also removes its cluster/user if no other context references them
- **`KUBECONFIG` env var**: respected if set, otherwise defaults to `~/.kube/config`

## Conventions

- Use `"use server"` directive for server actions, `"use client"` for interactive components
- Server actions return `{ success: true, data } | { success: false, error: string }`
- Icons from `lucide-react`
- Toasts via `sonner`
- All UI components use shadcn/ui primitives from `src/components/ui/`
- Light theme with teal primary accent — color system defined in CSS variables in `globals.css`
