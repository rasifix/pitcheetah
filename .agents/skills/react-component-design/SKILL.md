---
name: react-component-design
description: >-
  Use when creating, editing, or reviewing React components, hooks, props, or
  pages in apps/web to enforce clean separation between design-system
  primitives, presentational domain/feature views, and smart containers, tight
  prop contracts, pure data projections, and React state/effect best practices.
---

# React Component Design & Review

Use this workflow alongside [react-feature-architecture](../react-feature-architecture/SKILL.md) and [swiss-design-system](../swiss-design-system/SKILL.md) whenever designing or reviewing components in `apps/web/src`.

## 1. Classify the component before writing code

Place every component in exactly one layer with a single responsibility:

- **`components/ui/` (Design System)**: Agnostic visual primitives. No business types, no `api/`, no `i18n/`, no hardcoded app routes (`to="/..."`), and no imports from another primitive's `.module.css`. Target `<= 8` props; prefer compound components (`Card`/`CardHeader`/`CardBody`) over mega-prop surfaces.
- **`components/domain/` (Reusable Presentational Domain Views)**: Receive domain data and callbacks; no API calls, no transport types (`api/types`), no router hooks, and no mutation logic. Target `<= 5` props and `<= 4` collection/map ops.
- **`features/<name>/` (Feature Containers & Local Views)**: Split smart containers/hooks (server queries, mutations, form drafts) from presentational views (pure rendering). Expose public feature APIs through `features/<name>/index.ts` and import other features only via their `index.ts`.
- **`pages/` (Thin Route Boundaries)**: Read route/search params, guard auth/access, handle loading/error/not-found states, and render a feature container. Keep `<= 2` local state hooks and zero direct mutation hooks in pages.

## 2. Design tight, decoupled prop contracts

- **Keep props `<= 5`** for domain and feature components. When a component needs more, group cohesive fields into a typed view-model object (e.g. `roundSummary`, `filters`) or split sub-sections into focused components.
- **Never pass raw TanStack Query objects or hook return bags as props** (no `ReturnType<typeof use...>`, `UseMutationResult`, or `Pick<Management, ...>` drilling `.mutate`/`.isPending`/`.error` down the tree). Either pass narrow intent callbacks + `pending`/`error` flags to a presentational child, or let a self-contained feature card own its own mutation hook.
- **Do not import query/mutation hooks as types** (`import type { useUpdate... } from '../../api/queries'`); define explicit domain or feature input types.

## 3. Keep presentational components free of heavy calculation

- Move filtering, sorting, grouping, clash detection, and match/round resolution out of JSX into pure selector functions (`*.ts`) or feature hooks, keeping presentational views `<= 4` collection/map ops.
- Share projections across sibling views (e.g. scorekeeper/speaker round projection, public/TV match resolution + score hiding) instead of duplicating `useMemo` pipelines.
- Extract multi-branch inline `renderX(...)` helpers into small named components when they carry domain logic.

## 4. Check React state and effect hygiene

- **No render-time `setState`**: never call `set*()` synchronously in a component body.
- **No `useEffect` for derived state or prop syncing**: avoid synchronous `set*()` inside `useEffect`; model explicit user overrides (`override ?? defaultValue`) or derive during render.
- **Reset route-scoped state cleanly**: when a route page holds state tied to a route param (`tournamentId`, `eventId`), key the stateful child by that param so navigating between entities never leaks stale state or overwrites storage.
- **Keep user-facing copy in `useI18n()`**: do not hardcode German strings in components or layouts.

See [references/anti-patterns.md](./references/anti-patterns.md) for concrete before/after examples.

## 5. Run diagnostic audit and deterministic checks

1. Run the diagnostic script on touched files (or the whole web app):
   ```bash
   node .agents/skills/react-component-design/scripts/audit-react-components.mjs apps/web/src/path/to/File.tsx
   ```
2. Run the repo verification gate (which executes ESLint + `check-architecture.mjs` + `check-component-design.mjs`):
   ```bash
   npm run lint && npm test && npm run build
   ```
3. Never add new entries or raise numbers in the legacy ceilings of `apps/web/eslint.config.js`, `apps/web/scripts/check-architecture.mjs`, or `apps/web/scripts/check-component-design.mjs`; lower or remove entries as you refactor legacy files.
