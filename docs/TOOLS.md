# Tools & references

Every third-party product used in Atlas, with its documentation, for the case study's "Tools used" section and graphic. **Rule:** whenever a new tool or library enters the project, add a row here (CLAUDE.md enforces this for Claude Code too).

**Logos for the "Tools used" graphic:** [Simple Icons](https://simpleicons.org) has single-color SVG brand icons for most of these (CC0 files, search by name). Each icon page links the brand's own usage guidelines when the brand publishes them. Use logos only to show which tools were used ("built with …"). Don't recolor or alter them beyond what the brand allows, and don't imply endorsement. Monochrome (`currentColor`) icons keep the graphic consistent with the design system. Download them on your computer; this environment can't fetch binaries.

> Legend: **Core** = central to the story · **Supporting** = worth a mention · **Reference** = sources cited in the write-up

## Design

| Tool                          | Role in Atlas                                                | Docs                                                                                              | Tier       |
| ----------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- | ---------- |
| Figma                         | Design file, variables, components, Dev Mode                 | [help.figma.com](https://help.figma.com)                                                          | Core       |
| Figma MCP server              | Claude reads/writes the Figma file                           | [developers.figma.com/docs/figma-mcp-server](https://developers.figma.com/docs/figma-mcp-server/) | Core       |
| Atlas Tokens (own plugin)     | Free local push/pull of variables + styles (`figma/plugin/`) | [Figma Plugin API](https://developers.figma.com/docs/plugins/)                                    | Core       |
| Figma shaders (WebGPU / WGSL) | "Atlas Swirl" animated cover background                      | [WebGPU Shading Language](https://www.w3.org/TR/WGSL/)                                            | Supporting |
| Figma Code Connect            | Real React snippets in Dev Mode                              | [developers.figma.com/docs/code-connect](https://developers.figma.com/docs/code-connect/)         | Supporting |
| Inter                         | Body typeface                                                | [rsms.me/inter](https://rsms.me/inter/)                                                           | Supporting |
| Space Grotesk                 | Display typeface                                             | [Google Fonts](https://fonts.google.com/specimen/Space+Grotesk)                                   | Supporting |
| JetBrains Mono                | Code typeface                                                | [jetbrains.com/lp/mono](https://www.jetbrains.com/lp/mono/)                                       | Supporting |

## AI workflow

| Tool                   | Role                                                    | Docs                                                                                  | Tier       |
| ---------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------- | ---------- |
| Claude                 | Design + build partner (Figma MCP, research, code)      | [claude.ai](https://claude.ai)                                                        | Core       |
| Claude Code            | In-repo agent: `CLAUDE.md` rules, custom slash commands | [docs.claude.com — Claude Code](https://docs.claude.com/en/docs/claude-code/overview) | Core       |
| Model Context Protocol | How Claude connects to Figma / Playwright               | [modelcontextprotocol.io](https://modelcontextprotocol.io)                            | Supporting |
| Playwright MCP         | Lets Claude drive a browser for a11y reviews            | [github.com/microsoft/playwright-mcp](https://github.com/microsoft/playwright-mcp)    | Supporting |

## Front-end stack

| Tool                     | Role                                                     | Docs                                                                                                                                                         | Tier       |
| ------------------------ | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------- |
| React 19                 | UI                                                       | [react.dev](https://react.dev)                                                                                                                               | Core       |
| TypeScript               | Types (strict)                                           | [typescriptlang.org/docs](https://www.typescriptlang.org/docs/)                                                                                              | Core       |
| Vite                     | Dev server + build                                       | [vite.dev/guide](https://vite.dev/guide/)                                                                                                                    | Supporting |
| Tailwind CSS v4          | Styling; `@theme` generated from tokens                  | [tailwindcss.com/docs](https://tailwindcss.com/docs) · [theme variables](https://tailwindcss.com/docs/theme) · [colors](https://tailwindcss.com/docs/colors) | Core       |
| Base UI                  | Unstyled, accessible behavior for interactive components | [base-ui.com quick start](https://base-ui.com/react/overview/quick-start) · [components](https://base-ui.com/react/components/select)                        | Core       |
| class-variance-authority | Component variants (`cva`)                               | [cva.style/docs](https://cva.style/docs)                                                                                                                     | Supporting |
| tailwind-merge + clsx    | Class merging (`cn()`)                                   | [tailwind-merge](https://github.com/dcastil/tailwind-merge) · [clsx](https://github.com/lukeed/clsx)                                                         | Supporting |
| React Router             | Routing + lazy routes                                    | [reactrouter.com](https://reactrouter.com)                                                                                                                   | Supporting |
| TanStack Query           | Server state, caching, retries                           | [tanstack.com/query](https://tanstack.com/query/latest/docs/framework/react/overview)                                                                        | Core       |
| Zod                      | Runtime validation at API boundaries                     | [zod.dev](https://zod.dev)                                                                                                                                   | Core       |
| Mock Service Worker      | Mock-first API (dev, Storybook, tests)                   | [mswjs.io/docs](https://mswjs.io/docs)                                                                                                                       | Core       |

## Design system tooling & quality

| Tool                                  | Role                                    | Docs                                                                                                                                       | Tier       |
| ------------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ---------- |
| Storybook 9                           | Component docs + story tests            | [storybook.js.org/docs](https://storybook.js.org/docs)                                                                                     | Core       |
| Storybook Designs addon               | Figma frames beside stories             | [addon page](https://storybook.js.org/addons/@storybook/addon-designs)                                                                     | Supporting |
| msw-storybook-addon                   | Per-story API states                    | [github.com/mswjs/msw-storybook-addon](https://github.com/mswjs/msw-storybook-addon)                                                       | Supporting |
| Vitest                                | Unit + story tests                      | [vitest.dev](https://vitest.dev)                                                                                                           | Core       |
| Testing Library                       | Behavior-focused component tests        | [testing-library.com](https://testing-library.com/docs/react-testing-library/intro)                                                        | Supporting |
| Playwright                            | E2E journeys                            | [playwright.dev](https://playwright.dev/docs/intro)                                                                                        | Core       |
| axe-core                              | Automated a11y checks (Storybook + e2e) | [github.com/dequelabs/axe-core](https://github.com/dequelabs/axe-core) · [@axe-core/playwright](https://github.com/dequelabs/axe-core-npm) | Core       |
| Lighthouse CI                         | Performance/a11y budgets                | [github.com/GoogleChrome/lighthouse-ci](https://github.com/GoogleChrome/lighthouse-ci)                                                     | Supporting |
| Chromatic (optional)                  | Visual regression                       | [chromatic.com/docs](https://www.chromatic.com/docs/)                                                                                      | Supporting |
| ESLint + typescript-eslint + jsx-a11y | Linting                                 | [eslint.org](https://eslint.org/docs/latest/) · [typescript-eslint.io](https://typescript-eslint.io)                                       | Supporting |
| Prettier (+ Tailwind plugin)          | Formatting, class sorting               | [prettier.io/docs](https://prettier.io/docs/) · [plugin](https://github.com/tailwindlabs/prettier-plugin-tailwindcss)                      | Supporting |
| Husky + lint-staged                   | Pre-commit checks                       | [husky](https://typicode.github.io/husky/) · [lint-staged](https://github.com/lint-staged/lint-staged)                                     | Supporting |

## Delivery

| Tool           | Role                           | Docs                                                                                | Tier       |
| -------------- | ------------------------------ | ----------------------------------------------------------------------------------- | ---------- |
| Netlify        | Hosting + serverless API proxy | [docs.netlify.com](https://docs.netlify.com)                                        | Core       |
| GitHub Actions | CI pipeline                    | [docs.github.com/actions](https://docs.github.com/en/actions)                       | Core       |
| Dependabot     | Grouped dependency updates     | [docs.github.com — Dependabot](https://docs.github.com/en/code-security/dependabot) | Supporting |

## Standards & references (cite these in the write-up)

| Reference                                                                                                            | Used for                                                                                             |
| -------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/)                                                                            | Contrast gate thresholds (4.5:1 text, 3:1 UI components)                                             |
| [Design Tokens Community Group](https://www.designtokens.org/)                                                       | `tokens/*.json` format (DTCG)                                                                        |
| [OKLCH color picker](https://oklch.com)                                                                              | Explaining Tailwind v4's OKLCH palette and the sRGB conversion for Figma                             |
| [Tailwind v4 color palette](https://tailwindcss.com/docs/colors)                                                     | Source of the verbatim gray/indigo/status values                                                     |
| [Base UI v1.0 release](https://base-ui.com/react/overview/releases/v1-0-0)                                           | "Stable since Dec 11, 2025"                                                                          |
| [shadcn/ui: Base UI as default](https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default)                        | "Default primitive layer since July 2026"                                                            |
| [InfoQ on Base UI v1](https://www.infoq.com/news/2026/02/baseui-v1-accessible)                                       | Industry context (creators, MUI backing)                                                             |
| [Farnese Atlas photo (Lalupa, CC BY-SA 4.0)](https://commons.wikimedia.org/wiki/File:MAN_Atlante_fronte_1040572.JPG) | Cover art and the site intro; credit shown on both, self-hosted at `public/intro/farnese-atlas.webp` |
| [WAI-ARIA APG: Grid, Radio Group, Breadcrumb](https://www.w3.org/WAI/ARIA/apg/patterns/)                             | Keyboard and ARIA patterns for Calendar, Rating, Breadcrumb, Pagination                              |
| [MDN: `<video>` and WebVTT](https://developer.mozilla.org/en-US/docs/Web/API/WebVTT_API)                             | VideoPlayer captions (`<track kind="captions">`)                                                     |
| [MDN CC0 sample video](https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4)                     | Placeholder clip in the VideoPlayer stories; replace with real technique videos                      |
| [Figma MCP rate limits](https://developers.figma.com/docs/figma-mcp-server/rate-limits-access/)                      | Why the Figma file was built in a few large idempotent scripts                                       |

## Data sources (Insights page)

| Source                                                                                                                       | Used for                                         |
| ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| [IBJJF: 2023 World Championships Submission Breakdown](https://ibjjf.com/news/2023-world-championships-submission-breakdown) | Black-belt finishes by submission type (chart 1) |
| [BJJ Heroes: IBJJF World Championships 2022 Statistics](https://bjjheroes.com/?p=12800)                                      | Worlds submission rate by year (chart 2)         |
| Wikipedia, Graciemag, The National, FloGrappling (links on the page)                                                         | BJJ history timeline                             |

## Data sources (Explore page)

| Source                                                                                     | Used for                                                                                                                           | License       |
| ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| [GrappleMap](https://github.com/Eelis/GrappleMap) by Eelis van der Weegen and contributors | 601 named no-gi positions and 1,485 transitions as 3D stick figures, served by `/api/positions` (`netlify/functions/positions.ts`) | Public domain |
