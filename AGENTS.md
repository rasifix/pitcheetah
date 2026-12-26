# AGENTS.md — Coding Agent Guidelines for Pitcheetah

This file defines mandatory project conventions for all AI coding agents and contributors working in this repository.

---

## 1. Documentation & Specification Rules (Mandatory)

- **All specifications under `specs/` MUST be written in English.**
  - Official Swiss Football Association (SFV) proper nouns or domain terms may be included parenthetically in italics for clarity *(e.g., *Turnierreglement*, *Stärkeklasse*, *Ausführungsbestimmungen Kinder- und Jugendfussball 2026/27*, *Forfait*)*, but all headings, prose, diagrams, tables, and notes in `specs/**/*.md` must be in English.
- **Spec-Driven First**: Always update the relevant specification files under `specs/` (`vision.md`, `domain-rules.md`, `state-machines.md`, `usecases/*.md`, `ui/*.md`, `architecture.md`) **before** modifying application code.
- **API-Spec-First Review Gate (Mandatory)**: Before implementing or modifying any backend endpoint or public snapshot contract, **always** draft/update the API specification (`specs/api/openapi.yaml` & `specs/api/README.md`) first and wait for explicit user review/approval before writing backend implementation code.
- **Diagrams**: Use **Mermaid** (`flowchart`, `erDiagram`, `stateDiagram-v2`, `sequenceDiagram`) inside Markdown code fences so diagrams render natively across GitHub, editors, and Markdown viewers.

---

## 2. Product Scope & Current Stage

- **Product Name**: **Pitcheetah** — multi-club youth football tournament management platform (SFV categories, Swiss market, German `DE` UI for MVP).
- **Monorepo**. `apps/web` contains React, TypeScript, Vite and TanStack Query. `apps/api` contains the Node backend. `packages/shared` contains pure domain logic and validation schemas. See `apps/web/AGENTS.md` for frontend rules.
- **Areas Currently On Hold** *(do not implement unless explicitly asked)*:
  - Area **E** — Event-Wide Shift Planning & Volunteers (`UC-22`–`UC-25`, `UI-08`, `UI-09`, `UI-16`)
  - Area **G** Moderation & Support (`UC-28`–`UC-29`, `UI-23`) — *(Pilot Access Slice `UC-32`, `UI-21`, `UI-22` and Account Deletion `UC-33`, `UI-24` are active MVP)*
- **Explicit v1 Non-Goals**: Online payments/invoicing, multi-week leagues, in-app messaging, scheduled reminder emails, parallel/overlapping tournaments inside the same Event, manual individual match swapping, matchday mass time-shifting, Club Admin hierarchy, visual knockout tableau.

---

## 3. Code & Design System Conventions

- **Tech Stack**: React + TypeScript + Vite + **Plain CSS** (**strictly NO Tailwind**).
- **Design Language**: *"Swiss Matchday Programme"* (defined via CSS custom properties in `apps/web/src/styles/tokens.css`).
- **Component Architecture**:
  - Prefer reusable React UI primitives (`apps/web/src/components/ui/`) with scoped CSS Modules (`*.module.css`). Avoid ad-hoc utility or page-specific CSS class littering.
  - Keep pure business logic strictly separated in `packages/shared/src/domain/` (`types.ts`, `sfv.ts`, `schedule.ts`, `planner.ts`, `standings.ts`, `rounds.ts`, `regulations.ts`, `privacy.ts`) with unit tests in `packages/shared/src/domain/__tests__/`.
  - Keep all user-facing UI strings centralized in German (`de`) in `apps/web/src/i18n/` (`dictionaries.ts`, `slice2.ts`, `trainerAccount.ts`). Multi-language (`FR`/`EN`) translation files are intentionally omitted for MVP to keep maintenance lean.
  - The planned frontend decomposition sweep is complete for its agreed scope. Remaining oversized legacy files are tracked by individual ceilings in `apps/web/eslint.config.js`; do not add or widen exceptions, and remove each ceiling when its file meets the standard limit.
- **Child Privacy & SFV Rules**:
  - Allowed SFV birth years are displayed **only** on Player Lists (`TrainerPortalPage`, `TournamentManagePage` Tab 2) and Tournament Regulations (`RegulationsPage`) — never on category picker buttons or format review summaries.
  - Player Dates of Birth are strictly private to Event Organizers (and the submitting coach for their own team) — never exposed to Public pages, snapshots, TV Displays, or the Speaker Console.
  - All React state transitions must keep `setState` updaters pure (zero side effects inside React state updaters so `<StrictMode>` double-invocation cannot duplicate records).

---

Use explicit allowlists for public projections. Test privacy boundaries for snapshots, TV and speaker data. Add unit tests for new domain rules and regression tests for bug fixes where feasible.

## 4. Build & Test Commands

- **Node Runtime**: Use Node 22 (pinned in `.nvmrc`; on this machine ensure Node 22 is on `PATH`, e.g. `export PATH="$HOME/.nvm/versions/node/v22.23.3/bin:$PATH"`).
- **Always run before completing any code change**:
  ```bash
  npm run lint && npm test && npm run build
  ```
  Lint, workspace tests and production builds must pass with zero errors.
