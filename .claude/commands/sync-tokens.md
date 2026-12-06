---
description: Compare Figma variables with tokens/*.json and reconcile drift (either direction)
argument-hint: [pull|push]
---

Reconcile design tokens between Figma and code. Direction: **$1** (default: report only).

> Day-to-day syncing doesn't need this command or any premium tool: use the local **Atlas Tokens** plugin (`figma/plugin/`) plus `npm run tokens:pull` (see `figma/README.md`). Use this command for big reconciliations or when the plugin reports warnings.

1. With the Figma MCP, read the variable collections in the Atlas file (see `figma/README.md` for the file key): Primitives, Semantic (Light/Dark), Radius.
2. Run `npm run tokens` and read `figma/variables.json` (the code-side view).
3. Produce a diff table: variable | Figma value | code value | status (match / changed / only-in-Figma / only-in-code).
4. If `pull`: update `tokens/*.json` to match Figma, run `npm run tokens`, and show the contrast report. If the contrast gate fails, stop and explain which pair failed and suggest the nearest passing primitive.
5. If `push`: update the Figma variables to match `figma/variables.json` (semantic variables must stay **aliases** to primitives, not raw values).
6. Never change a token silently. List every change you made.
