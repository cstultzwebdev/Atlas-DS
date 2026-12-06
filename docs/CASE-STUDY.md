# Case study template: Atlas

> Raw material lives in [CASE-STUDY-NOTES.md](CASE-STUDY-NOTES.md), a running log of decisions, constraints and AI corrections. Fill this in as you build. It becomes the portfolio page. Aim for something someone can skim in about 3 minutes, with screenshots and short paragraphs.

## 1. The problem (2–3 sentences)

Who is it for, and what's hard about learning <guitar / jiu-jitsu / …> that a reference + map + quiz + trainer solves?

## 2. My role

Product design, design system, front-end engineering, AI workflow. Solo, about N weeks.

## 3. Design system

- Token architecture: primitives → semantic roles → components (diagram)
- Light/dark from one set of roles; contrast enforced in the build (link the Storybook contrast report)
- Figma ↔ code parity: variables, text styles, Code Connect (screenshot of Dev Mode showing real code)

## 4. Key screens

Explore · Map/detail · Quiz · Train, each with one sentence on the main design decision.

## 5. Engineering highlights

- Typed API layer: Zod-validated responses, a single `ApiError` with retry logic
- Mock-first development with MSW: every state designed before the backend existed
- Serverless proxy keeps third-party keys off the client
- Performance: route-level code splitting, Lighthouse budget in CI (insert scores)
- Accessibility: axe in Storybook + e2e, keyboard-only walkthrough (link a short video)

## 6. How I used AI

Link `docs/AI-WORKFLOW.md`. Show one concrete example of the AI being wrong and how the guardrails caught it.

## 7. Results & what's next

Metrics (Lighthouse, bundle size, test count, component count), what you'd do with more time.
