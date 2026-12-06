---
description: Scaffold a design-system component (component + stories + test + export), optionally from a Figma node
argument-hint: <ComponentName> [figma-url]
---

Create a new design-system component named **$1**.

If a Figma URL was given ($2), first read it with the Figma MCP (`get_design_context` and `get_screenshot`) and list the variants, states, and which Figma variables it uses. Then map each variable to our semantic Tailwind utilities (see `tokens/semantic.light.json`). If something in the design has no matching token, stop and ask. Do not invent one.

If the component is interactive (anything with focus management, popups, selection or toggling), build it on Base UI: fetch `https://base-ui.com/react/components/<name>.md` for its anatomy, data attributes and CSS variables first. Match the Figma layer names (they are Base UI part names).

Then follow CLAUDE.md rules exactly:

1. `src/components/ui/$1/$1.tsx`: `cva` variants, `cn()`, extends native `ComponentProps`, semantic tokens only, accessible by default.
2. `src/components/ui/$1/$1.stories.tsx`: `satisfies Meta<typeof $1>`, a story per variant, an "All variants" grid, and at least one `play` interaction test. Add `parameters.design` with the Figma URL if provided.
3. `src/components/ui/$1/$1.test.tsx`: behaviour tests (roles, keyboard, aria state), not snapshot tests.
4. `src/components/ui/$1/index.ts` and an export in `src/components/ui/index.ts`.
5. If a Figma URL was given: `src/components/ui/$1/$1.figma.tsx` Code Connect mapping (props ↔ Figma variant properties).

6. If the component was created or changed in Figma: rebuild the Playground page with `figma/scripts/build-playground.js` (via `use_figma`), check that **$1** appears in both the Light and Dark sections, and switch every property on its Playground instance to confirm there are no variant conflicts. Add a changelog line to `figma/guide.json`.

Finish by running `npm run lint && npm run typecheck && npm test` and summarise what you built and any design questions.
