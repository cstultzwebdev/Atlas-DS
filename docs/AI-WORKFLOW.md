# How I build with AI

This project is also a record of how I work with AI in 2026. The point isn't that AI wrote code. The point is where I used it, where I overrode it, and what guardrails keep its output trustworthy.

## The loop

```
 Idea ──► Figma (Claude via Figma MCP drafts variables + components; I art-direct)
            │
            ▼
       tokens/*.json ──► build-tokens (contrast gate) ──► Tailwind v4 theme
            │
            ▼
   Claude Code + /new-component  ──►  component + stories + tests
            │
            ▼
   CI: lint · types · unit · story tests (axe) · e2e (axe) · Lighthouse
            │
            ▼
        Human review (me) ──► merge
```

## Guardrails that make AI output safe to ship

| Guardrail | What it catches |
| --- | --- |
| `CLAUDE.md` hard rules | Hard-coded colors, missing stories, fetch-in-component, client-side API keys |
| Custom slash commands (`.claude/commands/`) | Inconsistent scaffolding. Every component is built the same way |
| Token contrast gate | A "nice-looking" color tweak that fails WCAG |
| Zod at every API boundary | Hallucinated or changed response shapes |
| Storybook story tests with axe = error | Inaccessible markup that "looks right" |
| Behaviour tests, not snapshots | AI-generated tests that just freeze whatever it wrote |
| PR template "AI assistance" section | Undisclosed generated code; makes review honest |

## Decision log

Keep this short and honest. Hiring managers read this section.

| Date | Area | AI did | I changed / rejected | Why |
| --- | --- | --- | --- | --- |
| 2026-11-24 | Tokens | Drafted palette + semantic roles; built contrast gate | Gate caught dark `border-input` at 2.93:1, bumped to `ink-400` | WCAG 1.4.11 needs 3:1 for control boundaries |
| 2026-11-24 | Figma | Built variables, styles, Button/Badge sets via Figma MCP from `figma/variables.json` | Starter plan allows 1 mode, so Dark became a parallel collection. Space Grotesk SemiBold unavailable, so headings moved to 500 in **both** Figma and code | Keep Figma and code identical rather than letting them silently diverge |
| 2026-11-24 | Figma | First review screenshot showed white strips in dark panels | Cleared default unbound white fills on layout frames | Visual QA caught what structural checks didn't |
| 2026-11-24 | Figma | Built 19 components + Tailwind-named variables (spacing, type scale) via Figma MCP | Fixed SelectOption sizing on the wrong axis (100px tall) and a Forms overlap caught in screenshots | Every build step ends with a screenshot review |
| 2026-11-24 | Tokens | Generated dark palette set `surface-sunken` = `bg` (ink-950) | Caught on the dark review sheet: Skeletons and neutral Badges vanished. Moved to ink-800 in Figma **and** code | Contrast gate only checks text pairs; added this as a reason to always review both modes visually |
| 2026-11-24 | Tokens | Rethemed to Tailwind v4 defaults (gray + indigo), primitives copied verbatim as OKLCH | Contrast gate failed Tailwind UI's usual dark pairs: white on `indigo-400` hover (3.1:1) and on `red-500` (3.8:1). Dark hover → `indigo-600`, dark danger text → `gray-950` | Stock palettes aren't automatically accessible; the gate keeps the swap honest |
| 2026-12-04 | Figma + code | Built 11 framework-parity components (Table, List, Chip, Rating, ProgressCircle, FileUpload, Calendar, Breadcrumb, Pagination, Stepper, Alert) in Figma via MCP, then in React with stories and Code Connect | Harness caught Stepper.Step losing its number override through a hidden layer; fixed with an absolutely positioned 0%-opacity layer. `getPageRange` and `getMonthGrid` were checked with Node before writing tests | Behavior borrowed from Bootstrap/PrimeNG/Material, names kept Tailwind so the system reads as one |
| 2026-12-06 | Figma + code + tokens | Built the Ask Atlas chat kit and VideoPlayer (Figma via MCP, React with stories, tests, Code Connect), 4 media color roles, a Technique use-case page | Generated CSS showed `media-track` without its alpha: fixed `withAlpha()` for hex. Screenshot review moved the chat from floating over the chapters to a docked side panel | Review the build output and the composed page, not just the component |
| | | | | |

## Prompts worth keeping

Save the prompts that worked, so the process can be repeated.

- *"Read this Figma node with the Figma MCP. List variants, states and the variables used. Map each variable to our semantic utilities; flag anything with no token instead of inventing one."*
- *"Write behaviour tests for X that would fail if keyboard support or aria state broke. No snapshots."*
