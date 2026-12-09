# ADR 0004: Token sync with no premium plugins or paid APIs

- **Status:** Accepted
- **Date:** 2026-11-24

## Context

Tokens live in `tokens/*.json` (ADR 0001) and must stay in sync with Figma variables in both directions. Constraint: **no premium plugins or paid tiers.** The file is on Figma's Starter plan.

| Option                                                  | Cost / limits                             | Verdict                                                                                                                              |
| ------------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Figma Variables REST API                                | Enterprise plan only (GET and POST)       | ✖ Not available                                                                                                                      |
| Tokens Studio etc.                                      | Git sync and multi-file features are paid | ✖ Premium                                                                                                                            |
| Figma's native variable import/export (Variables panel) | Free; DTCG JSON                           | ◐ Useful for quick exports, but community reports show import errors, and it doesn't cover text/effect styles, scopes or code syntax |
| Claude + Figma MCP (`/sync-tokens`)                     | Free; rate-limited on Starter             | ◐ Great for one-off reconciliation, not for every edit                                                                               |
| **Own local plugin (Plugin API)**                       | Free on every plan; no publishing needed  | ✔ Chosen                                                                                                                             |

## Decision

- **`figma/plugin/`**: a private development plugin ("Atlas Tokens"), plain JS with no build step and **no network access**.
  - **Push**: reads `figma/variables.json` → creates/updates collections, variables, aliases, scopes, code syntax, descriptions, text styles (with font-size variable binding) and effect styles. Matches by name, so it's safe to run repeatedly. **Preview** shows the exact diff before anything is written.
  - **Pull**: exports variables + styles to JSON (`figma/variables.figma.json`).
- **`scripts/pull-figma-tokens.mjs`** (`npm run tokens:pull [-- --write]`) merges a Figma export back into `tokens/*.json`. It's a dry run by default, and it **preserves the OKLCH source** of primitives unless the Figma hex actually changed.
- **Plan-aware:** by default `Semantic` ships with real Light/Dark modes (the file moved to Pro on Nov 24, 2026). `FIGMA_MODES=false npm run tokens` ships Dark as its own collection for Starter. The pull script reads either layout.
- Shared color math lives in `scripts/lib/color.mjs` so build and pull convert colors identically.

## Consequences

- Zero subscriptions. The whole loop runs on a free Figma account plus Node.
- Development plugins run in the **Figma desktop app** (Plugins → Development → Import plugin from manifest…).
- We maintain about 300 lines of plugin code ourselves. In exchange, the plugin handles exactly our schema (dual dark collection, Tailwind names, scopes, code syntax), which generic tools don't.
- Round trip verified: exporting an unchanged file yields "already match", and edits to a primitive, a semantic alias and a text size show up as exactly those three changes.
