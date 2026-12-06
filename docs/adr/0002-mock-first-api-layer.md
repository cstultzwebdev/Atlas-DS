# ADR 0002: Mock-first, schema-validated API layer

- **Status:** Accepted
- **Date:** 2026-11-24

## Context

The app will connect to several third-party APIs that may be rate-limited, keyed, slow, or change shape without warning. UI work shouldn't wait on them.

## Decision

- **MSW** handlers mirror the API contract. The same handlers power the dev server (`VITE_USE_MOCKS=true`), Storybook and tests.
- **Zod** validates every response at the boundary (`apiRequest(path, schema)`). Types are inferred from schemas.
- **TanStack Query** owns server state. Each feature exposes `queryOptions` factories.
- One **`ApiError`** class with a `kind` (`http | network | timeout | parse | aborted`). Retries only happen when `isRetryable` is true.
- Keyed providers go through a **serverless proxy** (`netlify/functions/api-proxy.ts`) with an allowlist. Keys never ship to the browser.

## Consequences

- Every state (loading, empty, error, 429) can be designed and tested in Storybook without a network.
- Upstream shape changes fail loudly with a `parse` error instead of breaking components quietly.
- Small runtime cost for validation; acceptable at this scale.
