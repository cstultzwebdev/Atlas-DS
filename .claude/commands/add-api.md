---
description: Integrate a third-party API end-to-end (proxy, schema, queries, mocks, stories)
argument-hint: <provider-name> <docs-url>
---

Integrate the **$1** API (docs: $2) using the project's API pattern:

1. Read the docs. Pick the 1–3 endpoints the feature needs. Confirm with me before going further.
2. **Proxy:** add `$1` to `PROVIDERS` in `netlify/functions/api-proxy.ts` (base URL, how the key is attached, allowed methods, cache seconds) and add the key name to `.env.example`. If the API is keyless and CORS-friendly, say so and skip the proxy.
3. **Schema:** Zod schemas in `src/features/<feature>/schemas.ts`, written from a real sample response. Only model the fields we use. Don't use `.passthrough()`.
4. **Queries:** `queryOptions` factories in `src/features/<feature>/api.ts` calling `apiRequest('/proxy/$1/...', Schema)`.
5. **Mocks:** MSW handlers in `src/mocks/handlers.ts` that return realistic fixtures (save real samples to `src/mocks/fixtures/$1/*.json`).
6. **Stories:** a feature story for success, loading, empty, error, and rate-limited (429).
7. **Tests:** a schema test against the fixture, so upstream shape changes fail loudly.

Then summarise rate limits, auth model and caching choices in `docs/adr/` as a new ADR.
