# Walkthrough video: one token, Figma → code → Storybook

A 2-minute screen recording for the case study (`links.video` in `src/features/case-study/content.ts`).
The story: change one variable in Figma, run `/sync-tokens pull` in Claude Code, and watch Storybook
update by itself. Then show the contrast gate refusing a change that fails WCAG.

> **Current video:** `public/video/atlas-walkthrough.mp4` is an _animated_ version of this script (UI recreated, token values and build output from the real pipeline). Record the real thing with the steps below and replace the file, or point `links.video` at a Loom embed.

Both token changes below were dry-run against the real token build:

| Change                                                                           | Result                                                 |
| -------------------------------------------------------------------------------- | ------------------------------------------------------ |
| Light `color/primary` indigo/600 → **blue/600**, hover indigo/700 → **blue/700** | ✔ 58/58 contrast checks pass                           |
| Dark `color/primary` indigo/500 → **blue/500**                                   | ✖ `[dark] primary-fg on primary: 3.76:1 (needs 4.5:1)` |

---

## Before you hit record (5 min)

1. **Terminal 1:** `npm run storybook`. Open http://localhost:6006 → **UI / Button / All Variants**. Add a second tab on **Foundations / Semantic Colors**.
2. **Terminal 2:** `claude` in the Atlas-DS folder, with the Figma MCP connected. Clear the screen.
3. **Figma desktop:** Atlas Design System → **Components** page, zoomed so the Button set is visible. Open the **Variables** panel on the **Semantic** collection.
4. Layout: Figma on the left half, Storybook on the right; Claude Code in a window you can bring forward (or bottom third).
5. `git status` should be clean in `tokens/`, so the diff at the end shows only this change.
6. Screen Studio: 1080p or 1440p, 30 fps, auto-zoom on clicks, cursor smoothing on. Loom: "Screen + cam" or "Screen only", 1080p.

## Script (about 2:00, about 280 words of narration)

| Time      | On screen                                                                                                                                                                                                                                    | Say (roughly)                                                                                                                                                                                                                                     |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0:00–0:12 | Figma left, Storybook right. Hover a primary button in each.                                                                                                                                                                                 | "This is Atlas. The same button lives in Figma and in React. Both read the same design tokens, so one change should flow through without anyone copying hex codes."                                                                               |
| 0:12–0:32 | Variables panel → Semantic → `color/primary`, Light column. Change alias **indigo/600 → blue/600**; `color/primary-hover` **indigo/700 → blue/700**. The Figma buttons turn blue.                                                            | "I'll change the brand color in Figma. It's not a hex value: it's an alias from a semantic role, primary, to a primitive, blue 600."                                                                                                              |
| 0:32–1:02 | Claude Code: type `/sync-tokens pull`. Let it read the variables, show the diff table, edit `tokens/semantic.light.json`, run `npm run tokens`. Zoom on "58/58 contrast checks pass".                                                        | "Now Claude Code reads the Figma variables through the Figma MCP, diffs them against the token files, and updates the JSON. The build regenerates the Tailwind theme and runs a contrast check on every text-and-background pair: 58 of 58 pass." |
| 1:02–1:20 | Storybook: buttons, badges and focus rings are blue **without a reload**. Flip to Foundations / Semantic Colors.                                                                                                                             | "And Storybook has already updated. No component changed. Every component uses `bg-primary`, never a palette class, so the token is the only thing that moved."                                                                                   |
| 1:20–1:48 | Back in Figma: Dark column `color/primary` **indigo/500 → blue/500**. Run `/sync-tokens pull` again. The build stops: `primary-fg on primary: 3.76:1 (needs 4.5:1)`. Claude names the failing pair and suggests blue/600. Accept; it passes. | "Here's the guardrail. In dark mode I'll try blue 500. White text on it is only 3.8 to 1, so the build refuses it, says which pair failed and proposes the nearest step that passes."                                                             |
| 1:48–2:00 | `git diff tokens/`: a few changed lines.                                                                                                                                                                                                     | "One design decision, a few changed lines, reviewed in a pull request. That's the whole pipeline: Figma, tokens, Tailwind, React, Storybook."                                                                                                     |

**If `/sync-tokens` is slow or the MCP isn't connected:** the plugin route tells the same story. Atlas Tokens plugin → **Push**, then `npm run tokens:pull`. Say "the free local plugin" instead of "Claude Code".

## After recording

1. **Put the tokens back:** set the two variables back in Figma (indigo/600, indigo/700, dark indigo/500), run `/sync-tokens pull` again, or run `git checkout tokens/ src/styles/ figma/variables.json`.
2. **Host the video**, either way:
   - **Loom or YouTube (unlisted):** paste the **embed** URL (`https://www.loom.com/embed/<id>` or `https://www.youtube.com/embed/<id>`) as `links.video`. Keeps the repo small. Turn on the host's captions.
   - **Screen Studio MP4 in the repo:** export H.264 1080p (keep it under about 25 MB), save as `public/video/atlas-walkthrough.mp4`, set `links.video: '/video/atlas-walkthrough.mp4'`. It plays in the design system's VideoPlayer. Add captions as `public/video/atlas-walkthrough.en.vtt` and set `links.videoCaptions` (WCAG 1.2.2).
3. Optional: a poster frame (the split screen at 1:05) as `public/video/atlas-walkthrough.jpg`.
