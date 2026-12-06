# ADR 0001: Design tokens in the repo are the source of truth

- **Status:** Accepted
- **Date:** 2026-11-24

## Context

Design and code drift when colors and type are defined in two places (Figma and CSS). Tailwind v4 moved configuration into CSS (`@theme`), which makes generated CSS a natural build target.

## Decision

- Tokens live in `tokens/*.json` (W3C DTCG format) in three tiers: **primitives** (raw palette), **semantic** (roles per mode), and **base** (type, radius, shadow).
- `scripts/build-tokens.mjs` generates the Tailwind `@theme`, light/dark CSS variables, `type-*` utilities, a typed TS object, and `figma/variables.json`.
- The default Tailwind palette is cleared (`--color-*: initial`), so only system colors exist.
- The build **fails** if any key semantic pair drops below WCAG AA in either mode.
- Figma variables mirror the same structure; semantic variables are aliases to primitives.

## Consequences

- One edit updates code, Storybook docs and (via `/sync-tokens push`) Figma.
- Components can't use off-system colors because those classes don't exist.
- The generator is ~200 lines with zero dependencies. It's simple to own, but we maintain it ourselves instead of using Style Dictionary.
