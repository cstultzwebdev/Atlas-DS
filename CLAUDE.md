# CLAUDE.md — project instructions for Claude Code

Atlas is a token-driven React design system and app. Read this before changing code.

## Stack

React 19 · TypeScript (strict) · Vite · Tailwind CSS v4 · **Base UI** (`@base-ui/react`) · TanStack Query · Zod · React Router · Storybook 9 · Vitest · Playwright · MSW

## Commands

| Task                              | Command                  |
| --------------------------------- | ------------------------ |
| Dev server (mock API)             | `npm run dev`            |
| Storybook                         | `npm run storybook`      |
| Rebuild tokens after editing JSON | `npm run tokens`         |
| Pull token edits made in Figma    | `npm run tokens:pull`    |
| Unit tests                        | `npm test`               |
| Story tests (interactions + axe)  | `npm run test:storybook` |
| E2E                               | `npm run test:e2e`       |
| Everything CI runs                | `npm run ci`             |

## Hard rules

1. **Tokens are the source of truth.** Never hard-code hex values or use palette classes (`bg-gray-900`, `text-indigo-600`) in components. Use semantic utilities: `bg-surface`, `text-fg-muted`, `border-border`, `bg-primary`, `text-primary-fg`, `ring-ring`, and the `type-*` text styles. To add a color role, edit `tokens/semantic.light.json` **and** `tokens/semantic.dark.json`, then run `npm run tokens`.
2. **Never edit generated files:** `src/styles/tokens.css`, `src/styles/tokens.generated.ts`, `figma/variables.json`.
3. **Every UI component ships as a folder** in `src/components/ui/<Name>/`:
   `<Name>.tsx`, `<Name>.stories.tsx`, `index.ts`, plus `<Name>.test.tsx` for logic, and an export in `src/components/ui/index.ts`.
   Pure helpers (formatters, range math) go in `<Name>.utils.ts`, hooks in their own file: a component file exports components, plus cva variant maps listed in `eslint.config.js` (Fast Refresh).
4. **Interactive components wrap Base UI** (`@base-ui/react/<component>`). Base UI owns behavior and a11y; we own every class. Style states with Tailwind data-attribute variants (`data-checked:`, `data-highlighted:`, `data-popup-open:`, `data-starting-style:`). Read the live docs at `https://base-ui.com/react/components/<name>.md` before writing one; don't rely on memory. Our wrappers expose a simple API and narrow `className` to `string`. Where Base UI has no primitive (Table, Pagination, Calendar, Rating, FileUpload, Stepper…), build on native elements with the matching ARIA pattern (grid, radiogroup, `aria-current`, `aria-sort`) and keyboard support.
5. **Variants use `cva`**, class merging uses `cn()` from `@/lib/cn`. Props extend the native element's `ComponentProps<'el'>` and spread `...props` last-but-className.
6. **Accessibility is not optional.** Real semantic elements, visible focus (`ring`), labels on every input, `aria-*` for state. Stories run axe with `a11y.test = 'error'`. Never set a story to `'off'` to make CI pass. Fix the component.
7. **Server data goes through TanStack Query + `apiRequest` + a Zod schema.** No `fetch` in components. Add query options to the feature's `api.ts`. Add matching MSW handlers in `src/mocks/handlers.ts`.
8. **Every data view handles four states:** loading (Skeleton), error (StateMessage tone="danger" + retry), empty (StateMessage + action), success. Add a story for each.
9. **Third-party API keys never reach the client.** Add providers to `netlify/functions/api-proxy.ts` and call `/api/proxy/<provider>/...`.
10. Use `import type` for types (`verbatimModuleSyntax`). Path alias `@/` → `src/`.

## Figma

- File: see `figma/README.md` for the URL and node IDs.
- Figma names map 1:1 to Tailwind: replace `/` with `-` (`color/surface-raised` → `bg-surface-raised`, `spacing/4` → `p-4`, `spacing/0_5` → `p-0.5`, `type/body-sm` → `type-body-sm`). Variant props match cva props.
- **No premium tools:** sync tokens with the local plugin in `figma/plugin/` (push) and `npm run tokens:pull` (pull). Never suggest paid plugins or the Enterprise-only Variables REST API.
- Variables mirror `figma/variables.json` (Primitives, Semantic with Light/Dark modes, Radius, Spacing, Typography).
- No `mode` variants: dark is previewed by setting a frame's Semantic mode to Dark. Figma property names/values must equal the React props; interaction-only looks go in `state`; every variant set must contain every property combination (no holes). After cloning variants in Figma, re-check component-property bindings. Never hide a text layer that carries a text property in some variants (overrides don't survive a trip through a hidden layer); keep it visible and fade or absolutely position it instead.
- Per-component Tailwind classes and node IDs: `docs/COMPONENT-SPECS.md`. Read it before building a 🆕 component.
- When implementing from Figma via the Figma MCP, map Figma variables to semantic utilities. Do not paste the generated hex values.
- After a component is built, add/update its `<Name>.figma.ts` Code Connect **template** file (Code Connect 2: `import figma from "figma"`, `figma.selectedInstance.getEnum/getString/getBoolean`, `export default { id, imports, example: figma.code`...` }`). Use full Figma URLs written out (the CLI rejects computed URLs). Publishing needs a Figma Organization plan.

## Working style

- Make a short plan before multi-file changes, then implement in small, reviewable steps.
- Run `npm run lint && npm run typecheck && npm test` before saying you're done.
- When unsure about a design decision, ask. Don't invent new tokens or variants.
- Log notable AI-assisted decisions in `docs/AI-WORKFLOW.md` (what was generated, what was changed, why).
- **Playground:** after adding, removing or renaming any Figma component, rebuild the Playground page: run `figma/scripts/build-playground.js` through the Figma MCP (`use_figma`, ending with `return await buildPlayground();`). It auto-discovers every component on the Components page and places one default instance of each, directly in the Light and Dark sections. Then confirm the new component is in both sections and switch its properties on the instance to check for conflicts. (Without Claude: Atlas Tokens plugin → _Rebuild Playground_.)
- **Use cases page (Figma):** Landing / About / Contact / Dashboard / Technique are composed only from library instances + tokens. Shared chrome lives in the Patterns section as local components (`Site / Header`, `Site / Footer`, `App / Sidebar`, `App / Stat`). Reuse them for new pages; don't hand-build one-off copies.
- **Living guide:** after any change a designer or developer would notice (new component, workflow, naming rule, limitation), update `figma/guide.json`: bump `updated`, edit the relevant section and add a changelog line. Then run `npm run guide`. Tell the user to click _Update guide_ in the Atlas Tokens plugin to refresh the Figma copy.
- **Tools registry:** when a new third-party tool or library enters the project, add it to `docs/TOOLS.md` (role, docs link, tier). Cite sources there too.
- **Case-study log:** whenever something non-obvious happens (a constraint, a tradeoff, a moment the AI was wrong and a guardrail or review caught it), add a line to `docs/CASE-STUDY-NOTES.md` with the right emoji tag.
