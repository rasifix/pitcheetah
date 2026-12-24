---
name: swiss-design-system
description: Use for Pitcheetah React components, controls, layouts, tables, overlays and CSS Modules in apps/web.
---

# Swiss Matchday Programme

1. Read specs/ui/design-system.md, apps/web/src/components/ui/index.ts and apps/web/src/styles/tokens.css from the repository root. Inspect the closest existing primitive and a caller.
2. Compose the screen with those primitives. For example, use Card, Stack and Input for a registration section. Put match-specific rendering in a domain view and its mutation in a feature.
3. When a reusable variant is missing, extend the primitive and check existing consumers. Export new primitives from the UI index. Document specialized native interactions at the call site.
4. Use semantic tokens in a colocated CSS Module. Check the diff for literal colors, arbitrary stacking levels and static inline styles.
5. Check focus order, accessible names, narrow screens and long German and French labels. Verify relevant TV or print surfaces when affected. Run the root checks.
