# AGENTS.md — Coding Agent Guidelines for Pitcheetah

This file defines repository workflow and engineering conventions for AI coding agents and contributors. All product scope, domain rules, privacy rules, state machines, use cases, UI specs, and API contracts live exclusively under `specs/` (treat `specs/` as the single source of truth — do not duplicate specifications here).

---

## 1. Specification & Review Workflow (Mandatory)

- **Specifications live in `specs/` and MUST be written in English** *(official SFV German proper nouns may appear parenthetically in italics for clarity)*.
- **Spec-Driven First**: Update the relevant files under `specs/` (`vision.md`, `mvp-scope.md`, `domain-rules.md`, `state-machines.md`, `usecases/*.md`, `ui/*.md`, `architecture.md`) **before** modifying application code.
- **API-Spec-First Review Gate**: Before implementing or modifying any backend endpoint or public snapshot contract, update `specs/api/openapi.yaml`, `specs/api/paths/**/*.yaml`, and `specs/api/README.md` first and wait for explicit user approval before writing backend code.
- **Diagrams**: Use **Mermaid** (`flowchart`, `erDiagram`, `stateDiagram-v2`, `sequenceDiagram`) inside Markdown code fences.

---

## 2. Repository Structure & Coding Conventions

- **Monorepo**:
  - `packages/shared` — Pure domain logic (`src/domain/`), Zod validation schemas (`src/schemas/`), and unit tests (`src/domain/__tests__/`).
  - `apps/api` — Fastify + TypeScript Node backend (`src/routes/`, `src/services/`, `src/db/`) and integration tests (`src/__tests__/`).
  - `apps/web` — React + TypeScript + Vite + TanStack Query frontend with **Plain CSS / CSS Modules** (**strictly NO Tailwind**). See [apps/web/AGENTS.md](./apps/web/AGENTS.md) for frontend rules.
- **UI Strings**: Keep all user-facing UI strings centralized in German (`de`) inside `apps/web/src/i18n/` (`dictionaries.ts`, `slice2.ts`, `trainerAccount.ts`).
- **Engineering Hygiene**:
  - Keep React `setState` updaters pure (zero side effects under `<StrictMode>`).
  - Use explicit allowlists for public projections and test privacy boundaries for snapshots, TV, and speaker data.
  - Add unit tests for new domain rules and regression tests for bug fixes.
  - Do not add or widen legacy `max-lines` ceilings in `apps/web/eslint.config.js`; remove each ceiling once compliant.

---

## 3. Build & Test Commands

- **Node Runtime**: Use Node 22 (pinned in `.nvmrc`; e.g., `export PATH="$HOME/.nvm/versions/node/v22.23.3/bin:$PATH"`).
- **Always run before completing any code change**:
  ```bash
  npm run lint && npm test && npm run build
  ```
  Lint, workspace tests, and production builds must pass with zero errors.
