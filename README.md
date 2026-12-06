# Atlas

**A token-driven design system and React app, built Figma → Tailwind v4 → React → Storybook with an AI-assisted workflow.**

Atlas is an interactive "learn anything with a shape" app with four modules: **Explore** (reference), **Map** (connected entries), **Quiz** and **Train** (timer). The concept is swappable (guitar, jiu-jitsu, night sky…, see [docs/CONCEPTS.md](docs/CONCEPTS.md)). The real subject of this repo is _how it's built_.

- 🎨 **Figma:** [Atlas Design System](https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf) (Tailwind-named variables, text/effect styles, 19 components, light/dark review sheets)
- 📚 **Storybook:** `/storybook` on the deployed site
- 🤖 **AI workflow:** [docs/AI-WORKFLOW.md](docs/AI-WORKFLOW.md)

## Quick start

**Prerequisites:** git and Node 22.12 or newer (+ npm). Every other dependency is in `package.json` and comes with `npm install`.
No Node yet? Install [nvm](https://github.com/nvm-sh/nvm) once, then open a new terminal:

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.8/install.sh | bash
```

(Or install Node 22 LTS from [nodejs.org](https://nodejs.org) and skip the `nvm` lines.)

```bash
nvm install        # first time only: installs the latest Node 22 (.nvmrc)
nvm use            # Node 22
npm install        # also copies the MSW worker into /public and sets up git hooks
cp .env.example .env
npm run dev        # app on :5173 with a mocked API, no keys needed
npm run storybook  # design system on :6006
```

For the test suites, also run `npx playwright install chromium` once (story tests and E2E drive a real browser).
After the first `npm install`, commit `package-lock.json`: CI waits for it.

> Dependency versions were pinned to known-good majors when this was scaffolded. Run `npm outdated` and `npx storybook@latest upgrade` to move to the newest releases.

## Architecture

```
tokens/*.json (DTCG) ──► scripts/build-tokens.mjs ──┬─► src/styles/tokens.css      Tailwind v4 @theme + light/dark vars + type-* utilities
        ▲                     │                     ├─► src/styles/tokens.generated.ts
        │                     └─ WCAG contrast gate  └─► figma/variables.json ──► Figma variables (via Figma MCP)
        │
   /sync-tokens (Claude Code + Figma MCP)

src/
  components/ui/      Design-system primitives: Button, Badge, Card, Input, Skeleton, Spinner, StateMessage, ThemeToggle
  components/layout/  AppShell (skip link, nav, theme toggle)
  features/           entries (API + explorer + detail), quiz, train
  lib/api/            apiRequest (Zod-validated fetch), ApiError, QueryClient
  mocks/              MSW handlers + seed data (dev, Storybook, tests)
  pages/              Lazy-loaded routes
netlify/functions/    api-proxy.ts: keeps third-party API keys server-side
```

## What's worth looking at

| Area                  | Highlights                                                                                                                                                                                                                                                             |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Design tokens**     | Three tiers (primitive → semantic → component). Default Tailwind palette cleared so off-system colors don't exist. Build **fails** on WCAG AA contrast regressions in light _or_ dark.                                                                                 |
| **Token sync (free)** | Own local Figma plugin (push with preview / pull) + `npm run tokens:pull`. No premium plugins, no Enterprise API.                                                                                                                                                      |
| **Figma parity**      | Variables with scopes + code syntax (`var(--ds-color-surface)`), text styles = `type-*` utilities, Code Connect mappings, Storybook Design panel.                                                                                                                      |
| **Components**        | Interactive parts on **Base UI** (behavior + a11y), styled with our tokens via `data-*` variants; Figma layers use Base UI part names. `cva` variants, semantic tokens only, accessible by default (labels, `aria-busy`, `aria-invalid`, focus rings, reduced motion). |
| **Data layer**        | TanStack Query `queryOptions` factories, Zod at every boundary, one `ApiError` with smart retry, URL-synced filters, all four data states handled.                                                                                                                     |
| **Third-party APIs**  | Serverless allowlisted proxy, so keys never ship to the browser. `/add-api` command integrates a new provider end to end.                                                                                                                                              |
| **Testing**           | Vitest unit tests · every story is a test (interactions + axe) · Playwright journeys + axe in light/dark · Lighthouse budget.                                                                                                                                          |
| **CI/CD**             | GitHub Actions: tokens check, lint, format, types, coverage, story tests, e2e, Lighthouse, optional Chromatic. Dependabot. Husky + lint-staged.                                                                                                                        |
| **AI workflow**       | `CLAUDE.md` project rules, `.claude/commands/` (`/new-component`, `/sync-tokens`, `/a11y-review`, `/add-api`), `.mcp.json` (Figma + Playwright MCP), PR template with an AI-disclosure section, decision log.                                                          |

## Scripts

| Command                           | What it does                                           |
| --------------------------------- | ------------------------------------------------------ |
| `npm run dev`                     | Tokens + Vite dev server                               |
| `npm run storybook`               | Tokens + Storybook                                     |
| `npm run tokens` / `tokens:check` | Build tokens / fail if stale (CI)                      |
| `npm test`                        | Unit tests (watch)                                     |
| `npm run test:storybook`          | Stories as tests in real Chromium (interactions + axe) |
| `npm run test:e2e`                | Playwright against the production build                |
| `npm run ci`                      | What CI runs, locally                                  |

First time running browser tests: `npx playwright install chromium`.

## Deploy (Netlify)

`netlify.toml` builds the app **and** Storybook into one site (`/` and `/storybook`). Add API keys as Netlify environment variables. Set `VITE_USE_MOCKS=false` once a real API is connected.

## Docs

- [docs/GUIDE.md](docs/GUIDE.md): the living how-to guide (also on the Figma Cover page; source: `figma/guide.json`)
- [docs/COMPONENT-SPECS.md](docs/COMPONENT-SPECS.md): every Figma component → its Tailwind classes, props and node ID
- [docs/AI-WORKFLOW.md](docs/AI-WORKFLOW.md): how AI is used, and the guardrails around it
- [docs/CASE-STUDY.md](docs/CASE-STUDY.md): portfolio write-up template
- [docs/CONCEPTS.md](docs/CONCEPTS.md): concept options and how to swap
- [docs/adr/](docs/adr): architecture decision records (tokens, mock-first API, Base UI)
- [docs/CASE-STUDY-NOTES.md](docs/CASE-STUDY-NOTES.md): running log of decisions and details for the case study
- [docs/TOOLS.md](docs/TOOLS.md): every tool and library with docs links, plus sources to cite
- [figma/README.md](figma/README.md): Figma file map, node IDs, Starter-plan notes
