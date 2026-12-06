---
description: Accessibility review of a component or page (code + rendered)
argument-hint: <path-or-route>
---

Do a WCAG 2.2 AA review of **$ARGUMENTS**.

1. Read the source. Check semantics (landmarks, headings, buttons vs links), labels, `aria-*` state, focus management, and keyboard support.
2. Run `npm run test:storybook` for related stories and report any axe violations.
3. If the Playwright MCP is available, open the route or story, tab through it, and check visible focus, focus order, and that nothing is reachable only by mouse. Check it at 200% zoom and at a 320px-wide viewport.
4. Report findings as a table: issue | WCAG criterion | severity | fix. Then fix the high and medium issues and add a story or test that would catch each one in the future.
