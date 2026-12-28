# Web contribution rules

Read the root AGENTS.md and the frontend section of ../../specs/architecture.md first.
Apply the local workflows below when relevant.

- For UI and CSS changes read ../../.agents/skills/swiss-design-system/SKILL.md.
- For screens, hooks, feature boundaries and refactoring read ../../.agents/skills/react-feature-architecture/SKILL.md.
- For component design, prop contracts, presentational purity and React state/effect hygiene read ../../.agents/skills/react-component-design/SKILL.md.

## Ownership

- Keep routes thin. Compose shells in components/layout and coordinate workflows in features/<name>.
- Import another feature through its index.ts only. Avoid circular dependencies.
- Keep components/domain presentational and components/ui independent of business types.
- Use api/queries for server state and api/client for HTTP. Reuse query keys and invalidate affected data after mutations. Keep polling centralized.
- Use URL parameters for shareable navigation. Keep sensitive input and drafts local. Use pure state updaters and reducers.
- Keep business rules in packages/shared. Test complex transitions and preserve privacy boundaries.

## Presentation

- Follow ../../specs/ui/design-system.md. Use existing primitives and CSS Modules with tokens. No Tailwind.
- Document native control exceptions for specialized interactions. Check keyboard operation, focus and labels.
- Keep user-facing text in German (`de`) inside `src/i18n` (no `fr`/`en` dictionaries in MVP).

## Changes and verification

- Follow the size table in the architecture spec. Split by responsibility. Extract touched sections of oversized components when extending them.
- The planned React decomposition sweep is complete for its agreed scope. Remaining oversized legacy files are listed as individual ceilings in `eslint.config.js`; treat that list as the source of truth for follow-up work.
- Never increase a legacy ceiling or add a new legacy exception in `eslint.config.js`, `scripts/check-architecture.mjs`, or `scripts/check-component-design.mjs` to accommodate new work. When changing a listed file, lower its ceiling after extraction and remove the exception once it meets the standard limit.
- Cover critical behavior before decomposition. Include loading, empty, failure and success states as applicable.
- Run the full root verification sequence in AGENTS.md.
