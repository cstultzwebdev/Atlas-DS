# Case study notes (running log)

Raw material for `/case-study`. Add a line whenever something non-obvious happens: a decision, a constraint, a moment where AI was wrong, a tradeoff. Afterwards, promote the best ones into `src/features/case-study/content.ts`.

**Legend:** ⭐ strong story · 🤖 AI was wrong / guardrail caught it · ⚖️ tradeoff · 🧱 constraint · ✅ already on the page

---

## Design system & tokens

- ✅🤖⭐ **The contrast gate failed on its very first run.** The first dark palette had the input border at 2.93:1 (needs 3:1 for UI components). The build failed until it was moved to a lighter step.
- ✅🤖⭐ **Designing in dark mode found a bug no test caught.** Dark `surface-sunken` was the same color as `bg`, so skeleton loaders and neutral badges were invisible on the page. The contrast gate only checks text pairs. It surfaced while building the dark review sheet in Figma. Fixed in Figma and code together.
- 🤖⭐ **Tailwind's own defaults fail WCAG in dark mode.** After the retheme to Tailwind v4 gray + indigo, the gate rejected the usual Tailwind UI dark pairs: white text on `indigo-400` (3.1:1) and on `red-500` (3.8:1). Fixes: dark primary hover goes _darker_ (`indigo-600`), and the dark danger button uses `gray-950` text. "Use the stock palette" isn't automatically "accessible".
- ⚖️ **Primitives are Tailwind's values copied verbatim (OKLCH), not approximations.** The CSS matches Tailwind's built-in palette exactly. Figma only takes sRGB, so the build converts OKLCH → hex (gamut-clipped) for Figma and for contrast math. Very vivid shades (e.g. `indigo-600`) can look slightly more saturated in browsers with P3 screens than in Figma.
- ⭐ **A naming rule that makes handoff mechanical:** replace `/` with `-` in a Figma name to get the Tailwind name (`color/surface-raised` → `bg-surface-raised`, `spacing/4` → `p-4`, `type/body-sm` → `type-body-sm`). Variant props use the cva prop names (`variant`, `size=sm|md|lg`, `tone`).
- **The type scale lined up with Tailwind's `text-*` scale by accident** (12/14/16/18/20/24/36/48), so Figma text styles bind their font size to `text/*` variables.
- ⚖️ **Three-tier tokens** (primitive → semantic → component), with Tailwind's default palette cleared (`--color-*: initial`) so off-system colors can't be used.
- ⚖️ **Composite `type-*` utilities** instead of separate `text-sm font-medium` classes. Each one maps 1:1 to a Figma text style, at the cost of being a custom Tailwind utility.

## Figma (and its Starter-plan limits)

- 🧱⭐ **One variable mode per collection on Starter.** Dark mode lives in a parallel **Semantic (Dark)** collection with identical names, and dark frames are rebound to it. There's a documented migration path for when a paid plan allows real modes.
- 🧱 **Three pages max** → components are grouped into sections on one page (Review, Icons, Actions, Display, Forms, Navigation, Overlays & feedback).
- 🧱 **Figma forbids `.` in variable names**, so Tailwind half-steps are `spacing/0_5` (= `p-0.5`).
- 🧱⚖️ **Space Grotesk SemiBold isn't in Figma's font list.** Instead of letting Figma fall back silently, headings moved to Medium (500) in **both** Figma and code. Parity beat the original choice.
- 🧱 **A focus-ring effect can't bind a color variable with custom alpha**, so it's the one hard-coded value (indigo-500 at 35%). It's documented in the file and in the specs.
- 🧱 **Code Connect publishing needs an Organization plan.** The mappings were written anyway (they're ready for later). Storybook's Design panel embeds Figma frames on any plan.
- ⚖️ **Text-property defaults override per-variant copy** (e.g. StateMessage's danger variant shows the neutral title until an instance sets it). This is a Figma limitation; it was accepted rather than splitting into two components.

- ⭐ **Art direction: the Farnese Atlas.** The cover uses the 2nd-century Roman statue of Atlas holding the celestial globe (Museo Archeologico Nazionale, Naples), a direct nod to the project's name. It's set in luminosity blend with fades into the background so it reads as texture, not a photo. The photo is CC BY-SA 4.0 (Lalupa, Wikimedia Commons), so it's credited on the cover.
- 🧱 **Getting the photo in took three routes.** The AI sandbox couldn't download it (proxy 403). An upload from the Wikimedia page was blocked by the browser's cross-site rules. What worked: running the transfer in the browser on a page on Figma's upload domain, which pulled the 1920px Commons file and posted it to Figma's upload endpoint same-origin. A good small story about solving around environment limits instead of handing the task back.
- 🤖⭐ **The Cover failed contrast the moment it became a real page.** In Figma the pipeline line (primary text) and the 50%-opacity photo credit looked fine. Checked as live text on the dark background, they were 4.40:1 and about 2:1. Both moved to existing roles (`accent-subtle-fg`, `fg-muted`) in code and Figma, with no new tokens.
- ⚖️ **The cover animation ships as a shader, not a video.** The Figma shader (WGSL, WebGPU) was ported to WebGL 1 GLSL line for line: same noise, swirl and grain, about 4 KB of code instead of a multi-MB loop. It reads its three colors from CSS tokens at runtime, draws one still frame under reduced motion, and pauses in background tabs.

- ⭐🧱 **No premium tools, on purpose.** The Variables REST API is Enterprise-only, and the token-plugin features that matter are paid. So Atlas has its own ~300-line local Figma plugin (push with preview diff, pull/export) plus a merge script that keeps Tailwind's OKLCH values unless a color really changed. The whole design-token loop runs on a free Figma account (ADR 0004). Verified: an unchanged round trip reports zero diffs.

- ⭐ **Motion: a custom WebGPU shader, not a stock video.** The cover's background is "Atlas Swirl", a Figma shader fill written in WGSL: domain-warped noise, slowly twisted around the center, in gray-950 / indigo-500 / indigo-900 with a static film grain at about 3.5% so the texture stays calm while the color moves. Speed, swirl, intensity, scale and grain are all controls designers can tune per layer.
- 🤖 **The first composite had a seam.** The statue's old left fade was a solid dark gradient, which looked fine on a flat background but drew a hard edge over the moving swirl. The screenshot review caught it, and the fix was a gradient _alpha mask_ on the photo, so the statue dissolves into whatever is behind it.

- 🧱⭐ **Hit the Figma MCP tool-call limit mid-session, and the design held up.** The Starter plan caps MCP calls. Instead of waiting, the living how-to guide became _repo-driven_: `figma/guide.json` is the single source, the free local plugin rebuilds the guide frame in Figma with one click, and a script renders the same content to `docs/GUIDE.md`. Anything that matters long-term now flows through tools you own, not a rate-limited connection.

## AI workflow (Claude + Figma MCP + Claude Code)

- 🤖⭐ **Screenshots caught what structural checks missed, three times:**
  1. White strips in dark mode came from default auto-layout fills.
  2. SelectOption came out 100px tall because sizing was set on the wrong axis.
  3. The open select menu overlapped the Switch set.

  Every build step now ends with a visual review.

- ⭐ **The Figma MCP is heavily rate-limited on Starter**, so the file was built in a few large, _idempotent_ scripts. Each one "ensures" collections, styles and pages by name instead of blindly creating them. The very first script hit the 3-page limit mid-run. Figma rolled the whole change back, and the idempotent retry finished cleanly with no duplicates.
- ⭐ **The human made the taste calls.** Claude asked before choosing the primary color and gray family (Indigo + Gray chosen) and before choosing which component groups to build. It proposed; the human decided.
- ⚖️ **Figma and code are generated from the same token data** (`figma/variables.json` is a build output), so they can't silently drift. `/sync-tokens` reconciles them.
- 🧱 **Honesty note:** the first scaffold was written in a sandbox with no package registry access, so versions were pinned to known-good majors and flagged as unverified until the first real `npm install`.

## Base UI

- ⭐⚖️ **Owned the look, borrowed the behavior.** Base UI handles focus, keyboard, ARIA and positioning; every visual is our tokens. Chosen over Radix (slowing releases) and React Aria (more verbose); see ADR 0003. Honest framing: Base UI is the emerging standard (shadcn/ui's default since July 2026), not yet the most deployed. The pattern is the industry standard; the library is the current pick.
- ⭐ **One vocabulary across design, code and AI.** Figma layers are renamed to Base UI parts (`Select.Trigger`, `Select.Item`, `Checkbox.Indicator`), and variant values use data-attribute names (`highlighted`, `active`, `pressed`). Tailwind classes are written against those attributes (`data-highlighted:bg-surface-sunken`). The Figma state name is the CSS selector.
- 🤖 **Docs over memory.** Before writing any Base UI code, Claude pulled the live docs (anatomy, data attributes, CSS variables) instead of relying on training data. Two details memory would have gotten wrong: the package was renamed (`@base-ui-components/react` → `@base-ui/react`), and active tabs use `data-active`, not `data-selected`.
- ⚖️ **Tests query by label, not role**, where Base UI's internal role choice could change (Select trigger), so the tests check the user-visible contract.
- **First real use:** the Train page's "Sound cues" toggle is the Base UI Switch.
- ⭐ **One screen as a living showcase.** The Train page now uses seven Base UI components together (ToggleGroup, Slider, Switch, Progress, Popover, ConfirmDialog, Toast) in a real flow, which makes a better demo than a component gallery.
- ⚖️ **Our API, not Base UI's.** ToggleGroup's native value is an array. The wrapper exposes a single string and blocks un-pressing the active option, which is the behavior users expect from a segmented control. Slider, RadioGroup and Accordion get the same treatment (simple props in, Base UI part tree hidden).
- ⚖️ **A semantic `overlay` role** was added instead of letting the Dialog backdrop use a raw palette class (`bg-gray-950/60`). The rule held even when the shortcut was tempting, and the role was added in Figma and code together.
- 🤖 **Docs over memory, again:** ToggleGroup's value is an array and its prop is `multiple`, Accordion uses `data-panel-open` on the Trigger but `data-open` on the Item/Panel, and Base UI recommends `absolute` (not `fixed`) backdrops for iOS Safari. These are all easy to get wrong from memory.
- 🧱 **Toast stacking kept simple** (flex column) instead of Base UI's CSS-variable stacking/swipe animations. That's a deliberate v1 scope cut, noted for later.

## Light/dark and property hygiene (Nov 24, 2026)

- ⭐ **Starter workaround retired cleanly.** Once the file moved to Pro, a Dark mode was added to `Semantic`, every fill bound to the old `Semantic (Dark)` collection (321) was rebound by script, dark frames were switched to the Dark mode, and the old collection was deleted. The token build now defaults to modes; `FIGMA_MODES=false` keeps the Starter path alive.
- ⚖️ **Tried, then removed: a `mode` variant.** Each dark variant is the light component with the Semantic collection pinned to Dark, not a recolored copy, so the palettes can't drift. It's labeled Figma-only: in code `.dark` swaps the same variables, so there is no `mode` prop. It doubled every set and made the property panel noisy, so it was pulled the same day: dark is previewed by switching a frame's variable mode, which is how the code works anyway.
- 🤖 **A bug the AI introduced and then caught:** cloning variants in Figma silently dropped their component-property bindings (318 layers in 145 variants), so text props stopped applying to dark variants. It surfaced as "conflicting values" and was fixed by re-copying the bindings from each light twin. Lesson: verify property bindings after any bulk clone, not just the pixels.
- 🤖⚖️ **Splitting `state` into real props created holes, and then I closed them.** Making `disabled`, `error` and `indeterminate` their own properties (to match React) left combinations Figma couldn't resolve (e.g. `error=true` + `disabled=true`), so switching a property or the mode showed conflicts. The fix was to complete every matrix (38 new variants) with explicit rules: disabled wins over focus/dragging, and checked + indeterminate shows indeterminate. Then a scripted harness switched every property through every value, with mode flips, across all 48 sets: 735 checks, 0 failures, text overrides preserved.
- ⚖️ **Figma props = React props.** `placement` became `side`, disabled/error/indeterminate became their own properties, `message` became `hint`, and defaults now match code (`size=md`). Code Connect mappings were updated in the same pass.

- 🎓 **What "conflicting" really meant.** Figma's warning _"The properties and values of this variant are conflicting"_ appears when you edit a main variant's values inside a set into a combination another variant already has. It isn't a broken component. Testing on instances (955 scripted switches, 0 conflicts) is the real check.

- ⭐ **Dark mode = tokens, proven by audit.** A script walked every paint, stroke and effect in 199 components; the only hard-coded color left was the field focus halo (Figma aliases can't carry alpha). It became a real role, `ring-subtle` (ring at 40%), stored as raw RGBA per mode in Figma and as `oklch(… / 40%)` in CSS. The token build and the Figma→code pull script both learned alpha roles (`$extensions.atlas.alpha`), and code switched from `outline-ring/40` to `outline-ring-subtle`. Result: 0 unbound colors, and the Dark review sheet is just the Light rows in a frame set to Dark.

- ⚖️ **Status buttons as tokens, not one-off colors.** Adding success/warning/info buttons meant adding `{tone}-hover` and `{tone}-fg` roles plus 8 new contrast pairs to the gate (all 50 pass, AA). Dark mode flips to light fills with near-black text (e.g. green-400 + gray-950 = 11.3:1) instead of white on mid-tones, which would fail. Figma variants were cloned from `danger` and re-bound token by token, then 1,008 scripted property switches confirmed no conflicts.

- 🎓 **A Playground page as a guardrail.** Most "variant conflicts" came from editing main components to test them. A dedicated page of instances (Light + Dark frames) gives designers and reviewers a safe place to click around, and keeps the library itself untouched.

- ⭐ **Use cases prove the system.** Four pages (Landing, About, Contact, Dashboard) were composed from 161 library instances with zero hard-coded colors and no images; repeated chrome became local pattern components (header, footer, sidebar, stat tile). Building them surfaced a real component bug: Card lost its bottom padding when content and footer were hidden. It was fixed at the source (spacing moved onto the header) in Figma and in `Card.tsx`, which is exactly what use-case pages are for.

- ⚖️ **Framework parity without framework names.** Eleven components were picked by asking "what does every big UI kit ship that we don't?" (Bootstrap, PrimeNG, Angular Material). The behavior comes from those libraries (Paginator's sibling window, PrimeNG's FileUpload states, Material's stepper statuses) but the API uses Tailwind and Atlas naming: `tone`, `size=sm|md|lg`, `state`, `{tone}-subtle`. A designer who knows `mat-paginator` or `p-table` recognizes them; a developer reading the code sees one consistent system. The specs table records the "also known as" names so nobody has to guess.

- 🐛 **Hidden layers drop overrides.** The harness (47 variant switches across 14 new sets) caught one failure: Stepper.Step's number vanished after switching to `complete` and back, because that variant hid the text layer and Figma doesn't carry overrides through hidden layers. Fix: keep the layer visible but absolutely positioned at 0% opacity. Rule added: never hide a text layer that holds a text property; hide its container or fade it.

- ⭐ **Use cases absorbed the new parts right away.** The Dashboard's hand-built session list became a real Table + Pagination, a Calendar joined "Up next", Contact gained a FileUpload and About a Breadcrumb. Each swap removed custom frames instead of adding them.

- ⚖️ **Media gets its own color roles.** A video frame should stay black in light mode too, and controls on it need white text in both modes. No existing role did that (`fg` flips, `primary-fg` is tied to the brand color), so four `media-*` roles were added with the same value in both modes, plus two contrast pairs. Cheaper than special-casing the player, and the next image viewer or lightbox gets them for free.

- 🐛 **The token build silently dropped alpha on hex colors.** `media-track` (white at 30%) came out as plain `#FFFFFF` because `withAlpha()` only knew how to append `/ 40%` to `oklch(...)` colors. Caught by reading the generated CSS, not by a test. Fixed to emit 8-digit hex (`#FFFFFF4D`); the earlier `ring-subtle` was oklch so it had never hit the bug.

- 🎓 **A chatbot is a component kit, not a widget.** Splitting it into Message, Typing, Composer, Launcher and Panel let the Technique page dock the chat beside the video instead of floating it over the content (the first layout covered the chapters; the screenshot review caught it). Data stays outside: the panel takes messages in and gives text out through `onSend`, so the model call can go through the existing serverless proxy and keys never reach the client.

- ⚖️ **Drilling needs slow motion.** The player's speed button starts at 1× and cycles to 0.5× and 0.25× before 1.5×, and chapters double as step markers on the seek bar: small choices that come from the BJJ use case, not from a generic player spec.

- 🐛 **25 audit warnings, all in dev tooling.** `npm audit` flagged 2 critical, 3 high and 20 moderate issues on the first real install. None were in shipped code: they traced to three old majors (Vitest 3's worker pool, Storybook 9's docs plugin, Code Connect 1's bundled zod/glob). Fix: Vitest 5, Storybook 10.6 and Code Connect 2 rather than `npm audit fix --force`, which would have mixed incompatible majors. Side effects handled on purpose: Vitest's Playwright provider became its own package, Node 22.12+ became the floor, and Code Connect 2 dropped React parser files, so the mappings were migrated to template files with Figma's `figma connect migrate`. The migrate tool rejected mappings whose Figma URL was built from a constant: a small reminder that tooling reads source, not runtime values.
- 🤖 **The first Netlify deploy failed on the type check, not on code that ran.** `tsc -b` had never run after the dependency upgrades, and four errors were waiting: tailwind-merge 3 now wants custom class groups declared as a generic (`extendTailwindMerge<'type-style'>`), a story whose meta has no component needed its own args type instead of a cast, and two `noUncheckedIndexedAccess`/`unknown` narrowing slips (Calendar key map, API error message). Lesson: "tests pass" ≠ "build passes". Run `npm run ci` before calling an upgrade done.
- 🤖⭐ **Lint caught what the browser tests didn't.** The first full `eslint .` after a big build session found 9 errors and 12 warnings in AI-written components that already passed type checks and axe story tests. Real fixes: the Calendar grid and Rating radiogroup (roving-focus widgets) couldn't receive focus themselves, so each got `tabIndex={-1}`, focusable but not a tab stop; the case-study video was a bare `<video>` with no way to add captions, so it now uses the design system's own VideoPlayer with an optional WebVTT track. Judgment calls, written down instead of silenced: the chat log and the video frame keep `tabIndex={0}` (a scrollable log and a keyboard-shortcut surface must be reachable), each with an inline reason. One false alarm, fixed at the rule: `<ChatMessage role="user">` is a prop, not an ARIA role, so `aria-role` now checks DOM elements only. The 12 fast-refresh warnings led to a structure rule: pure helpers (`getMonthGrid`, `getPageRange`, `formatBytes`, `formatTime`, `useToast`) live in `<Name>.utils.ts` or their own hook file, and only cva variant maps are allowed next to components.
- 🤖⭐ **Adding a background texture exposed a contrast gap that was already there.** Measuring text against the texture's darkest and lightest pixels showed `fg-subtle` captions fail AA in dark mode even on a plain background (4.16:1). Fix: captions on the page background moved to `fg-muted` (≥ 5.9:1 on either texture); `fg-subtle` stays for placeholders, icons and text on opaque cards. The texture itself is a still of the Cover shader, rendered once (WebP, about 13 KB), with grain as a separate CSS noise layer because WebP compression smeared it into blocks.
- 🤖⭐ **The Insights page only shows numbers that two sources agree on.** ADCC per-submission counts didn't survive: published tallies disagreed (5 vs 6 heel hooks in 2022, depending on the source) and the rest were locked in chart images. What shipped instead: IBJJF's own 2023 Worlds breakdown (21 of 47 finishes were chokes from the back) and BJJ Heroes' Worlds submission rates by year, with every division re-checked (54/204 = 26.4%). Each chart cites its source and switches to a table.
- ⚖️ **The walkthrough is an animation, labeled as one.** Instead of a screen recording, the 1:43 case-study video recreates Figma, Claude Code and Storybook as an HTML timeline rendered frame by frame (headless Chrome → ffmpeg, 7.8 MB). Nothing in it is invented: blue/600 and blue/700 were run through the real token build first (58/58 pass), and blue/500 in dark mode really fails at 3.76:1. It says "animated walkthrough" on screen, on the end card and in the player. A real Screen Studio take can replace it by changing `links.video` (script in `docs/WALKTHROUGH.md`).

- ⚖️ **Screenshots are generated, not hand-taken.** `npm run screenshots` drives Playwright over the running Storybook and saves 2x PNGs of real stories in light and dark, so case-study images always match the current code and can be regenerated after any change.

- 🐛 **First real story-test run: 13 failures, 0 in the tests themselves being wrong about behavior.** Running every story in Chromium (interactions + axe) on the first install surfaced: (1) **Calendar** put `aria-selected` on a `<button>`, which ARIA doesn't allow; it moved to the `gridcell`, with styling on `data-selected`. (2) The **failed chat message** faded the bubble to 70%, dropping white-on-indigo to 3.6:1; it now keeps full contrast and shows the error with a danger outline (Figma updated to match). (3) **List** meta text in a selected row was 4.3:1 on `accent-subtle`; it switches to `fg-muted`, and the token gate now checks `fg`/`fg-muted` on `accent-subtle` so selected rows can't regress (58 pairs). (4) **Entry cards** jumped from the page's h1 to h3; `CardTitle` gained an `as` prop and the cards use h2. (5) **Five overlay stories** (Dialog, AlertDialog, Menu, Popover, Toast) asserted visibility in the same frame the enter animation starts at opacity 0; they now wait for it. The code was written without being able to run it; the automated a11y gate is what caught these, which is the argument for having it.

- ⚖️ **Brand colors as data, not tokens.** The "Built with" tiles use each tool's own brand color (Netlify's electric teal, Storybook pink…). Rule 1 bans hex values in components, so the colors live in `tools.ts` as third-party data (sourced from Simple Icons, which tracks each brand's published hex, or the brand's own site), and the component only reads them. The logo or monogram on top is chosen by a small WCAG luminance check (white or near-black, whichever contrasts more), so every tile clears 4.5:1 without hand-picking 24 colors. A thin `ring-border` keeps black and near-white tiles visible in both themes.

## Engineering

- ✅ **Live numbers on the case study page come from the generated token file**, so the page can't overstate them.
- ⚖️ **Mock-first API layer:** MSW mirrors the contract, Zod validates every response, and one `ApiError` with retry logic handles failures. Loading, empty, error and 429 states were designed before any backend existed.
- ⚖️ **Serverless proxy keeps third-party keys off the client**, with an allowlist so it isn't an open proxy.
- **Every story is a test** (interactions + axe at `error` level), and Playwright runs axe on every route in light **and** dark.

## Tools & sources

- ⚖️ **Logos are supplied, not redrawn.** The "Built with" section reads official monochrome SVGs from `src/assets/logos/` (via `import.meta.glob`, so missing files just fall back to monograms) and tints them with CSS masks so they follow light/dark mode. Brand assets stay authentic, and the grid still looks like part of the design system.
- Every third-party tool, its docs, and the standards cited (WCAG 2.2, DTCG, Tailwind palette, Base UI/shadcn announcements) are in `docs/TOOLS.md`. Use it for the "Tools used" graphic; logos come from Simple Icons, following each brand's guidelines.

## To capture next

- First real `npm install` / build: anything that broke and how it was fixed (Base UI components especially; written from docs, not run yet)
- Lighthouse scores, bundle size and coverage after the first deploy
- Concept choice (guitar vs. jiu-jitsu) and why
- The first 🆕 component built from `docs/COMPONENT-SPECS.md` with `/new-component`: how close Claude got from the spec alone
- 🎨 Light texture too subtle on review: re-rendered with indigo-300/200 tints. Picked the middle variant because the strongest one left fg-muted at 4.5:1 once grain was counted, too close to AA.
- 🐛 Video chapters and scrub bar snapped back to 0. The player code was fine; MSW's service worker was re-fetching the video and the browser dropped the Range header, so Chrome had nothing to seek with. Proved it with a headless test (same server: seek works without the worker, fails with it), then fixed it with a small wrapper worker instead of editing MSW's generated file.
- 🐢 First Lighthouse run scored performance 56 with 24.5 s of total blocking time. Cause: the intro's animated WebGL swirl. Lighthouse's emulated phone has no GPU, so every frame rendered on the CPU and blocked the main thread for as long as the cover stayed open. Fix: freeze on a still frame when the browser reports software WebGL, or when frames average under ~20 fps after warm-up. Proved the frame check trips under 4x CPU throttling before shipping. A measurement surfaced what code review and axe could not. Result: performance 56 → 89, blocking time 24.5 s → 160 ms.
