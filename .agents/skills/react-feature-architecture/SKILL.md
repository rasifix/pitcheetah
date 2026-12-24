---
name: react-feature-architecture
description: Use for Pitcheetah React screen creation, oversized page decomposition, wizard steps, query ownership and feature refactoring in apps/web.
---

# Feature extraction

1. Read specs/architecture.md and apps/web/AGENTS.md. Map route inputs, query keys, mutations, drafts and rendering responsibilities before editing.
2. Capture critical behavior in tests. For a roster editor include switching registrations, refreshing while editing, saving and failure recovery. Keep private fields out of public projections.
3. Extract one cohesive workflow such as a player list tab into features/<name>. Leave guards and route parameters in pages. Keep single-use views local and move reusable domain rendering to components/domain.
4. Separate complex transitions into a focused reducer or hook. Keep calculations in shared domain modules and reuse api/queries. Trace invalidations through affected screens.
5. Check imports across feature boundaries. Lower the corresponding ESLint ceiling or remove it once compliant. Run focused tests and the root verification sequence.
