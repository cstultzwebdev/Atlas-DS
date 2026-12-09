<!-- GENERATED from figma/guide.json by `npm run guide`. Edit the JSON, not this file. -->

# How to use Atlas

_A plain-language guide to this Figma file and how it connects to the code. Updated as the project changes. Check the changelog at the bottom._

**Last updated:** 2026-12-09

## 1. What’s in this file

| Where                 | What you’ll find                                                                                                                                                                                                                                                         |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Cover page            | The cover artboard and this guide.                                                                                                                                                                                                                                       |
| Foundations page      | Every color role in light and dark, the Tailwind palette, text styles, radius and shadows.                                                                                                                                                                               |
| Components → Review   | Every component in light and dark. Start here to see the whole system at a glance.                                                                                                                                                                                       |
| Use cases page        | Landing, About, Contact, Dashboard and Technique pages built only from our components and tokens, plus shared Patterns (header, footer, sidebar, stat tile) and app patterns from the live site: Stick figure (default and tap), Position card and Path finder controls. |
| Playground page       | One instance of every real component, in a Light section and a Dark section. One click selects the component; test properties here.                                                                                                                                      |
| Components → sections | Icons (49) · Actions · Display · Forms · Navigation · Overlays & feedback · Chat · Media. 56 component sets + 23 single components.                                                                                                                                      |

## 2. Names match Tailwind

Take any variable or style name, replace “/” with “-”, and you have the Tailwind name. Nothing to translate.

| In Figma                         | In code                                         |
| -------------------------------- | ----------------------------------------------- |
| color/surface-raised             | bg-surface-raised (var(--color-surface-raised)) |
| spacing/4 · spacing/0_5          | p-4 · p-0.5 (Figma doesn’t allow “.” in names)  |
| radius/lg · shadow/md            | rounded-lg · shadow-md                          |
| type/body-sm                     | type-body-sm                                    |
| variant · size=sm\|md\|lg · tone | The same props on the React component           |

## 3. Using components

- Drag components from the Assets panel. Props in the right panel are the same as the React props.
- Layer names are Base UI part names (Select.Trigger, Select.Item, Checkbox.Indicator…). Developers see the same words in code.
- Property names are the React prop names: disabled, error, indeterminate, side, tone, hint. Interaction-only looks (hover, focused, highlighted, dragging) live in state, named after the attribute Base UI sets, so state=highlighted is data-highlighted: in Tailwind.
- Swap icons with the icon property. Never detach an instance to change one.
- Disabled = set the instance’s opacity to 50%.
- The default variant matches the code default (for example, Button size md). The one inversion: Figma’s showLabel is hideLabel in code.
- Every combination of property values exists, so you can change any property in any order. Where two states can’t happen together (dragging + disabled), the disabled look wins.
- To try a component, use the Playground page: everything there is an instance, so you can change any property safely. Don’t test inside the component sets on the Components page: changing a main component’s values renames that variant, and Figma warns “The properties and values of this variant are conflicting” if another variant already has those values.

## 4. Guardrails

Rules this project already learned the hard way. Each one comes from a decision or a bug recorded in the repo (docs/CASE-STUDY-NOTES.md, the ADRs, code comments).

- Components use semantic colour roles only, never a fixed colour. Dark mode is fully token-driven: ring-subtle replaced the last hard-coded colour (Nov 24).
- The token build checks WCAG contrast on the key semantic pairs in light and dark, and fails if a change breaks AA. Fix the token; don’t work around the check.
- Coloured text uses accent-subtle-fg, not primary. primary (and primary-hover) is only 3:1-safe: fine for fills, icons, borders and focus rings, but in dark mode it can't also pass 4.5:1 as small text, because it has to keep white text on buttons readable. The contrast gate now checks accent-subtle-fg on bg and surface.
- Change tokens in tokens/*.json, then push them to Figma with the Atlas Tokens plugin (or pull a Figma edit back with npm run tokens:pull). Don’t rename a variable in Figma only: the names are the Tailwind class names.
- No premium plugins or paid APIs for token sync (ADR 0004). The loop runs on the private Atlas Tokens plugin plus Node.
- Property names and values match the React props. Conflicting names were fixed on Nov 24, when 318 lost property bindings were restored.
- Never hide a text layer that holds a text property: Figma drops the override (Stepper.Step lost its number this way). Hide its container or fade it to 0%.
- A new component ships with a Code Connect template (*.figma.ts), a Storybook story, a row in Components → Review (light and dark) and a Playground rebuild (figma/scripts/build-playground.js).
- Data shown in the product needs a cited source: “Don’t add a figure without a source” (src/mocks/insights.ts). GrappleMap data is public domain and credited wherever it appears.
- In the grappling animations, colour follows the action (mover = primary, the one it’s done to = fg-muted) and the A / B markers follow the person. Never use colour to say who is who.
- Run npm run ci before calling a change done: the first Netlify deploy failed on a type check that tests never ran.

## 5. Light and dark

Colors come from the Semantic collection, which has two modes: Light and Dark. Both point at the Tailwind gray and indigo palettes, so light and dark always match the code.

- Every color in every component is a Semantic token (an audit found zero hard-coded colors), so switching the mode recolors everything correctly.
- To see dark, select a frame or an instance and set Semantic to Dark in the right panel (Appearance). Everything inside follows.
- Components don’t have a light/dark property. They take the mode of the frame they sit in, just like the .dark class in code.
- The Review section has a Light sheet and a Dark sheet with every component; the Dark sheet is just the Light rows in a frame set to Dark.

> **Theme Studio (live site only)**: The palette button in the site header re-points the semantic roles at another Tailwind brand palette (or a scale generated from any hex) and another neutral, in both modes, and re-runs the token contrast gate. It changes only that visitor's browser, never the tokens or this file. To adopt a theme for real, change the {color.indigo._} and {color.gray._} references in tokens/semantic.*.json, run npm run tokens, then push to Figma.

## 6. Changing a color, size or text style

The repo’s tokens are the source of truth. Both directions are free, with no premium plugins.

#### Code → Figma

1. Edit tokens/*.json and run npm run tokens. It also checks every color pair for WCAG contrast.
2. In the Figma desktop app: Plugins → Development → Atlas Tokens (first time: Import plugin from manifest → figma/plugin/manifest.json).
3. Choose figma/variables.json → Preview changes → Apply to Figma.

#### Figma → code

1. Change the variable or style in Figma.
2. Atlas Tokens → Export JSON → save as figma/variables.figma.json.
3. Run npm run tokens:pull (preview), then npm run tokens:pull -- --write, then npm run tokens.

> **Never hard-code colors**: Use a role (surface, fg-muted, primary…). If nothing fits, add a new role to tokens/semantic.*.json instead of picking a raw palette color.

## 7. Adding a new component

1. Design it in the right section, using variables for every color, spacing and radius value.
2. Name the layers after Base UI parts if it’s interactive, and name states after Base UI’s attributes (highlighted, open…).
3. Add a description: what it’s for, the React usage, and the key Tailwind classes.
4. Put an instance in both Review sheets.
5. The Playground updates itself: Claude rebuilds it after every new component (or click Rebuild Playground in the Atlas Tokens plugin). Check your component there in Light and Dark.
6. Copy the component’s link, then in Claude Code run /new-component <Name> <figma link>.

```
/new-component Tooltip https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf?node-id=11-222
```

## 8. Cover art and motion

- The background is the Atlas Swirl shader (layer: Motion / Swirl background). Select it and open the fill to adjust Speed, Swirl, Intensity, Scale, Grain and colors.
- The statue (Art / Farnese Atlas) uses Luminosity blend plus a gradient mask (Mask / fade) so it dissolves into the motion. Change the photo’s opacity to make it stronger or quieter.
- Keep the photo credit (bottom-right). The photo is CC BY-SA 4.0 by Lalupa via Wikimedia Commons.

## 9. Keeping this guide up to date

1. Edit figma/guide.json in the repo (Claude does this as part of each change) and add a changelog line.
2. Run npm run guide to refresh docs/GUIDE.md.
3. In Figma: Atlas Tokens → Update guide → pick figma/guide.json. The guide frame on the Cover page is rebuilt in place.

## 10. Plan limits (and workarounds)

The file is on a Pro plan, so Light/Dark are real variable modes. A few limits remain:

| Limit                                   | What we do instead                                                                               |
| --------------------------------------- | ------------------------------------------------------------------------------------------------ |
| No “.” in variable names                | Half steps are spacing/0_5                                                                       |
| Code Connect publishing (Organization+) | Templates ready in the repo (*.figma.ts, Code Connect 2); Storybook shows Figma frames meanwhile |
| Variables REST API (Enterprise)         | Own free plugin + npm run tokens:pull                                                            |
| Back on Starter?                        | FIGMA_MODES=false npm run tokens ships Dark as its own collection                                |

## 11. Where things live in the repo

| Path                     | What                                                                  |
| ------------------------ | --------------------------------------------------------------------- |
| tokens/                  | Source of truth for colors, type, radius, shadow                      |
| src/components/ui/       | Components (Base UI + our classes), stories, tests                    |
| figma/plugin/            | Atlas Tokens: free sync plugin (tokens + guide)                       |
| figma/scripts/           | build-playground.js: rebuilds the Playground from the Components page |
| figma/guide.json         | This guide's content                                                  |
| docs/COMPONENT-SPECS.md  | Every component → its Tailwind classes and node IDs                   |
| docs/CASE-STUDY-NOTES.md | Running log of decisions for the portfolio write-up                   |
| docs/TOOLS.md            | Every tool used, with docs links                                      |

## 12. Changelog

- Dec 9, 2026: Coloured text (case-study eyebrows, Back to Explore, the current video chapter) moved from primary to accent-subtle-fg after the end-to-end axe run found primary text at 4.4:1 in dark mode. The contrast gate gained two pairs (62 checks). Phones get a menu button in the site header.
- Dec 8, 2026: Figma caught up with code: 17 icons (compass, network, circle-help, timer, contrast, palette, type, eye, user, clock, layers, accessibility, gauge, package, shield-check, arrow-left-right, route), Logo, Timeline (+ Timeline.Item) and BarChart (+ BarChart.Row, default · hover · dimmed), with Code Connect templates. Their sample content is real Insights data (IBJJF 2023 Worlds breakdown, BJJ history), not placeholders.
- Dec 8, 2026: Combobox matches the code: Clear button (showClear), optional leading icon (showLeadingIcon, off by default) and a group heading in the popup. Use cases › Patterns gains Stick figure (default · tap), Position card and Path finder controls. Review rows and the Playground were rebuilt; Review / Dark no longer overlaps Review / Light.
- Dec 8, 2026: New Guardrails section, and every new component’s description lists its overrides and the project rules behind them.
- Dec 8, 2026: Train gains a Path finder tab: the fewest moves from one position to another (or to any guard, pin, back control…) through GrappleMap, up to three different routes, played as one animation. Unnamed moves now read “Transition”, and A / B markers show on every stick figure, not just Train.
- Dec 7, 2026: Train adds identity markers: an A / B badge above each grappler's head (surface-raised fill, border-strong ring, fg text), so you can follow a person while colour follows the move.
- Dec 7, 2026: Animations colour by action: the grappler making the move is primary, the one it's done to is fg-muted (Explore moves, Quiz, Train). Train's play-by-play marks moves with A/B chips instead of colour dots, since colour now follows the move rather than the person.
- Dec 7, 2026: Train is now a simulated no-gi roll: /api/roll strings real GrappleMap moves into a plausible sequence (styles: Balanced, Hunt the finish, Flow roll; 8–40 moves) and plays it as one animation with a follow camera and a clickable play-by-play. At the tap the winner turns success green and the submitted body part of the other grappler lights up danger red. The round timer that used to live here is no longer on the page.
- Dec 7, 2026: The Quiz now runs on GrappleMap: four question types (Name it, Moves from, Where next, Which move) generated by /api/quiz/question, filterable by position family, with the answer's move played after you check. Option buttons show stick figures when the options are positions.
- Dec 7, 2026: Explore is live data: 601 no-gi positions and 1,485 transitions from GrappleMap (public domain) via a new /api/positions Netlify function, with search, family filters with counts, and pagination. Cards show the position as two stick figures (primary and fg-muted, so they follow the theme); the detail page lists moves out and ways in and plays each one.
- Dec 7, 2026: New Logo component: the Atlas mark drawn inline with semantic tokens (tile = primary, globe = primary-fg), used in the site header. It follows light/dark and any Theme Studio brand; when a brand needs dark text, the globe turns dark too. The favicon and Storybook brand image stay static files.
- Dec 7, 2026: Theme Studio on the live site: a palette button in the header picks a brand color (17 Tailwind palettes or any hex) and a neutral (8 Tailwind neutrals) and re-themes every component live by overriding the semantic --ds-color-* variables behind @theme inline. It re-runs the 58 token contrast checks and moves a brand role along its scale when one fails (yellow's primary uses 700 in light mode). Saved per browser, applied before first paint, and lazy-loaded so the first download doesn't grow.
- Dec 7, 2026: First download cut from 198 KB to 160 KB gzip (core runtime 196 → 152 KB). sideEffects: CSS-only, so unused barrel exports drop (Dialog was riding along); env.ts no longer uses Zod; ToastProvider moved into TrainPage and the unused TooltipProvider removed; the intro + shader are a lazy chunk, prefetched with the statue photo (now WebP, 80 KB) only when the cover will show; React and the router get their own long-cached chunk. Deep links skip the intro entirely.
- Dec 7, 2026: AppShell gets its own tests (nav, skip link, intro gate, focus hand-off, logo reopen), and barrel index.ts files are excluded from coverage since they only re-export. Line coverage 68% → 71%, 158 tests passing.
- Dec 7, 2026: `npm run test:coverage` now runs unit and Storybook tests together: 152 tests passing, 68% line coverage (unit-only was 18.9%). Fixed the Node-env test setup, the Code Connect coverage exclude, and five stale story tests (ToolsUsed, Tabs, Toast, two Select picks). Case study Results complete.
- Dec 7, 2026: After the swirl fix, Lighthouse mobile: performance 89 (was 56), total blocking time 160 ms (was 24.5 s), SEO 100 (was 92), accessibility and best practices 100. Case study Results updated.
- Dec 7, 2026: First Lighthouse run (mobile): accessibility 100, best practices 100, SEO 92, performance 56. The intro swirl was drawing on the CPU on the GPU-less test phone (24.5 s of blocking time); it now freezes on a still frame when the browser reports software WebGL or frames run under ~20 fps. Added robots.txt (SEO). Case study Results now show measured values with notes, and What's next was rewritten from the audit.
- Dec 7, 2026: In dev, Storybook links (home 'View the design system', intro card, case study) now open the deployed Storybook instead of localhost:6006, which only worked with `npm run storybook` running. Override with VITE_STORYBOOK_URL.
- Dec 7, 2026: Sync audit. Figma variables, text styles and effect styles match code value-for-value (68 primitives, 43 semantic × 2 modes, 6 radius, 33 spacing, 13 typography, 11 text styles, 3 effects); only media-fg and media-muted scopes differ. All 37 Code Connect links resolve. Not yet in Figma: BarChart, Timeline and 14 newer icons. No stories yet: Skeleton, Spinner, ThemeToggle.
- Dec 7, 2026: BarChart renders on its own card surface (border, surface fill, p-5). On Insights the two submission charts are now two equal-height cards side by side.
- Dec 7, 2026: Light-mode texture toned down to a faint haze (indigo-300/200 tints at 25%) after several review rounds.
- Dec 7, 2026: Fixed video seeking (chapters and scrub bar snapped back to 0). Cause: MSW's service worker re-fetches every request and the browser drops the Range header on media, so Chrome can't seek. New public/atlas-sw.js wraps mockServiceWorker.js and lets video/audio go straight to the network; the app and Storybook register it instead. Don't edit mockServiceWorker.js: msw regenerates it.
- Dec 7, 2026: VideoPlayer chapter list now sits in a Card with a 'Chapters' label, so it reads on the page texture.
- Dec 7, 2026: Case study Results cards get icon tiles (accessibility, gauge, package, shield-check), matching the hero fact cards. New icons: AccessibilityIcon, GaugeIcon, PackageIcon, ShieldCheckIcon.
- Dec 7, 2026: With the page texture in place, long prose now sits on a Card surface: case study Problem, Figma intro (with its embed), AI-workflow intro (with its table) and What's next; the Explore entry summary; the Insights timeline and its sources. Short page intros and headings stay on the background. Rule: running text longer than a sentence or two goes on a surface.
- Dec 7, 2026: Case study hero facts (Role, Timeline, Stack, AI tools) are now four separate cards, each with an icon tile matching the override cards. New icons: UserIcon, ClockIcon, LayersIcon.
- Dec 7, 2026: Light-mode texture made stronger (deeper indigo-300/200 tints) so it reads on gray-50. fg-muted still passes AA on its darkest spots, grain included (about 4.8:1).
- Dec 7, 2026: The whole site now sits on a static texture taken from the Cover's Atlas Swirl shader: a lavender haze in light mode, indigo smoke in dark mode, plus fine grain (public/textures/, about 13 KB each). Captions on the page background moved from fg-subtle to fg-muted so they pass AA on the texture.
- Dec 7, 2026: Case-study override cards now carry an icon for each story: contrast (the contrast gate), type (the font weight fix), eye (visual QA), moon (the dark-mode token bug). New icons in code: contrast, type, eye, moon; Figma icons follow in the Figma pass.
- Dec 7, 2026: New Insights page (nav: Insights) with two new components, BarChart and Timeline: how black belts finish at the Worlds, the submission rate by year, and a short history of BJJ. Every number is cited. Home module cards now have icons (compass, network, question, timer). Figma versions of the new components are coming in a second pass.
- Dec 6, 2026: New frame on the Cover page: Embed / Case study (icons + every Button variant, all instances). The case-study page's Figma embed opens on it. Keep it as instances so it stays in sync.
- Dec 6, 2026: Clicking the Atlas logo in the site header reopens the intro (the Figma Cover) at any time.
- Dec 6, 2026: Lint is clean (0 errors, 0 warnings). Pure helpers now live in <Name>.utils.ts next to each component (Calendar, Pagination, FileUpload, VideoPlayer), useToast has its own file, and the case-study video uses the VideoPlayer component so it can carry captions.
- Dec 6, 2026: The Cover is now the site's intro screen. It appears at the root URL once per browser session (add ?intro to see it again), with the Atlas Swirl shader ported to WebGL and three ways in: the app, the case study and Storybook. Two Cover colors changed to pass WCAG AA on the dark background: the pipeline line is now accent-subtle-fg (primary text was 4.40:1) and the photo credit is fg-muted at full opacity.
- Dec 6, 2026: Card has a new showHeader toggle. Turn it off for a content-only card (like the case-study override cards): Content now pads 20 on all four sides instead of starting flush with the top border. Code matches with CardContent first:pt-5.
- Dec 6, 2026: Dev tooling upgraded to clear npm audit (Vitest 5, Storybook 10.6, Code Connect 2). Code Connect mappings migrated from React parser files (.figma.tsx) to template files (.figma.ts). New `npm run screenshots` captures case-study images of real stories, light and dark.
- Dec 6, 2026: Ask Atlas chatbot kit (Chat panel, Chat.Message, Chat.Typing, Chat.Composer, ChatLauncher) and a VideoPlayer with chapters, speed control and captions. New media color roles (media, media-fg, media-muted, media-track) keep the player dark in both modes. A new Technique use-case page combines the player, chapters and a docked chat.
- Dec 4, 2026: Eleven framework-parity components (patterns from Bootstrap, PrimeNG and Material, named the Tailwind way): Table, List, Chip, Rating, ProgressCircle, FileUpload, Calendar, Breadcrumb, Pagination, Stepper and Alert, plus 7 icons. Each is in Figma, in code with stories and Code Connect, in the Playground and Review sheets, and used on the Dashboard, Contact and About pages.
- Dec 3, 2026: New Use cases page: Landing, About, Contact and Dashboard built from library instances and tokens, with shared Site/Header, Site/Footer, App/Sidebar and App/Stat patterns. Card now keeps its bottom padding when content and footer are hidden.
- Dec 3, 2026: The Playground now rebuilds itself from the Components page (figma/scripts/build-playground.js, also a Rebuild Playground button in the Atlas Tokens plugin). New components are added automatically.
- Dec 3, 2026: New Playground page: one instance of all 48 components in Light and Dark sections, placed directly (no wrapper frames) so one click selects the real component.
- Nov 24, 2026: Button and IconButton gained variant=success · warning · info (warning is the caution color). New tokens success/warning/info-hover and -fg, contrast-checked in light and dark.
- Nov 24, 2026: Dark mode is fully token-driven: new ring-subtle role (focus halo, 40% alpha) replaced the last hard-coded color; all 17 newer components added to both Review sheets.
- Nov 24, 2026: Removed the mode=light|dark variants (dark preview = set the frame’s Semantic mode). Every set re-verified: no duplicates, no missing combinations, 955 property switches on instances with no conflicts.
- Nov 24, 2026: Completed every variant matrix (no missing property combinations), so switching any property or mode never lands on a variant that doesn’t exist. Disabled wins over focus/dragging; checked+indeterminate shows indeterminate.
- Nov 24, 2026: 17 more Base UI components (Avatar, Separator, Meter, Collapsible, Scroll Area, Number Field, Fieldset, Checkbox Group, Combobox, Autocomplete, OTP Field, Toolbar, Menubar, Navigation Menu, Drawer, Preview Card, Context Menu).
- Nov 24, 2026: Every component set has mode=light|dark; Semantic now has real Light/Dark variable modes (file moved to Pro).
- Nov 24, 2026: Fixed conflicting properties: names and values now match the React props; restored 318 property bindings lost on cloned variants.
- Nov 24, 2026: Living how-to guide added (repo-driven; rebuilt in Figma by the Atlas Tokens plugin).
- Nov 24, 2026: Cover motion: Atlas Swirl shader background + Farnese Atlas art with gradient mask.
- Nov 24, 2026: Free token sync: Atlas Tokens plugin (push / preview / export) + npm run tokens:pull.
- Nov 24, 2026: Added Slider, Radio Group, Accordion, Menu, Popover; all interactive components follow Base UI anatomy.
- Nov 24, 2026: Retheme to Tailwind v4 gray + indigo; new overlay role.
- Nov 24, 2026: Tailwind naming, spacing and type scales, 19 components, light/dark review sheets.
- Nov 24, 2026: File created: variables, text and effect styles, Button and Badge.
