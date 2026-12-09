import { storybookUrl } from '@/lib/env';

/**
 * All case-study copy lives here, so you can edit words without touching layout.
 * Anything marked `null` renders as a clearly-labelled placeholder until you fill it in.
 */

export const links = {
  liveApp: '/',
  storybook: storybookUrl,
  figma: 'https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf',
  /**
   * Figma embed, focused on the "Embed / Case study" frame on the Cover page (icons + every Button
   * variant, all linked instances). Set the file's sharing to "Anyone with the link can view" or the
   * embed shows a login wall.
   */
  figmaEmbed:
    'https://embed.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=348-2&embed-host=atlas',
  repo: 'https://github.com/cstultzwebdev/Atlas-DS' as string | null,
  /**
   * Loom / YouTube embed URL or a direct .mp4. Currently an animated walkthrough (UI recreated,
   * token values and build output from the real pipeline); swap in a screen recording any time.
   */
  video: '/video/atlas-walkthrough.mp4' as string | null,
  videoPoster: '/video/atlas-walkthrough.jpg' as string | null,
  videoChapters: [
    { time: 0, title: 'One token, three surfaces' },
    { time: 12, title: 'Change color/primary in Figma' },
    { time: 26, title: '/sync-tokens pull in Claude Code' },
    { time: 46, title: 'Storybook updates without a reload' },
    { time: 58, title: 'The contrast gate says no' },
    { time: 74, title: 'Take the passing step' },
    { time: 88, title: 'The diff' },
  ],
  /** WebVTT captions for a direct .mp4 video (WCAG 1.2.2). */
  videoCaptions: null as string | null,
};

export const hero = {
  eyebrow: 'Case study · Design systems · Front-end · AI workflow',
  title: 'Atlas: one source of truth from Figma to production',
  summary:
    'I designed and built a token-driven design system and the app that uses it. Figma variables, Tailwind v4, React components and Storybook all generate from the same tokens, and an AI-assisted workflow is fenced in by tests, so speed doesn’t cost quality.',
};

export type MetaIcon = 'role' | 'timeline' | 'stack' | 'ai';

export const meta: { icon: MetaIcon; label: string; value: string }[] = [
  { icon: 'role', label: 'Role', value: 'Design, design system, front-end, AI workflow' },
  { icon: 'timeline', label: 'Timeline', value: 'Solo · in progress' },
  {
    icon: 'stack',
    label: 'Stack',
    value: 'Figma · Tailwind v4 · React 19 · TypeScript · Storybook',
  },
  { icon: 'ai', label: 'AI tools', value: 'Claude + Figma MCP · Claude Code' },
];

export const problem = {
  heading: 'The problem',
  body: [
    'Design systems drift. Colors get tweaked in Figma but not in code, someone ships a one-off hex value, and dark mode quietly fails contrast. AI coding tools make this worse: they produce plausible-looking UI fast, with no idea what the system’s rules are.',
    'I wanted a system where drift is structurally hard, and where AI speeds me up without lowering the bar.',
  ],
};

export const decisions = [
  {
    title: 'Tokens in the repo are the source of truth',
    body: 'Colors, type, radius and shadow live in tokens/*.json (W3C format). One script generates the Tailwind theme, typed tokens for docs, and the data used to build Figma variables.',
  },
  {
    title: 'Semantic roles, not raw colors',
    body: 'Components only use roles like surface, fg-muted and primary. Dark mode is a different set of values for the same roles. The default Tailwind palette is removed, so off-system colors don’t exist.',
  },
  {
    title: 'Accessibility is a build failure, not a review comment',
    body: 'The token build checks WCAG contrast for key pairs in both modes and fails if any drops below AA. Every Storybook story runs axe in CI.',
  },
  {
    title: 'Mock-first, schema-validated data',
    body: 'MSW mocks mirror the API contract and Zod validates every response, so loading, empty, error and rate-limit states are designed before any backend exists. Third-party keys stay behind a serverless proxy.',
  },
];

export type OverrideIcon = 'contrast' | 'type' | 'eye' | 'moon' | 'shield';

export const aiWorkflow: {
  intro: string;
  guardrails: { name: string; catches: string }[];
  overrides: { icon: OverrideIcon; title: string; body: string }[];
} = {
  intro:
    'AI did a lot of the typing. The interesting part is the guardrails that make its output safe to ship, and the moments I overrode it.',
  guardrails: [
    {
      name: 'CLAUDE.md rules',
      catches: 'Hard-coded colors, missing stories, fetch in components, client-side keys',
    },
    {
      name: 'Custom commands',
      catches: 'Inconsistent scaffolding. /new-component builds every component the same way',
    },
    { name: 'Contrast gate', catches: 'A “nice-looking” color tweak that fails WCAG' },
    { name: 'Zod at the boundary', catches: 'Hallucinated or changed API response shapes' },
    { name: 'Story tests + axe', catches: 'Inaccessible markup that looks right' },
    {
      name: 'ESLint jsx-a11y',
      catches:
        'Widgets that can’t take focus, tabIndex on the wrong element, video without a captions track',
    },
  ],
  overrides: [
    {
      icon: 'contrast',
      title: 'The contrast gate caught a generated token',
      body: 'The first dark palette had the input border at 2.93:1. The build failed on its first run, and I bumped it to a lighter primitive (4.64:1).',
    },
    {
      icon: 'type',
      title: 'Figma and code had to agree, so I changed the code',
      body: 'Figma didn’t have the SemiBold weight of the display font. Instead of letting Figma fall back silently, I moved headings to Medium in both Figma and the tokens.',
    },
    {
      icon: 'eye',
      title: 'Visual QA caught what structural checks missed',
      body: 'The generated Figma review sheet passed every structural check but showed white strips in dark mode: default frame fills. A screenshot review caught it, and I fixed it at the source.',
    },
    {
      icon: 'moon',
      title: 'Designing in dark mode found a token bug the tests couldn’t',
      body: 'Building the dark review sheet showed skeleton loaders disappearing: the generated dark palette made surface-sunken the same color as the page. The contrast gate only checks text pairs, so I fixed the token (ink-950 → ink-800) in Figma and code together.',
    },
    {
      icon: 'shield',
      title: 'A passing gate was checking the wrong bar',
      body: 'The contrast gate held the indigo primary to 3:1, the bar for icons and borders. But the same token was also used for small text, which sat at 4.4:1 in dark mode. The end-to-end axe run caught it. I moved colored text to a text-safe role and added those pairs to the gate, so it can’t come back.',
    },
  ],
};

/**
 * Measured, not estimated. Lighthouse: PageSpeed Insights (Lighthouse 13, mobile) on the live
 * home page. Initial JS: gzip size of the scripts a first visit downloads. Coverage: run
 * `npm run test:coverage` (unit + Storybook projects) and copy the "All files" lines figure.
 */
export type ResultIcon = 'a11y' | 'performance' | 'bundle' | 'coverage';

export const results: { icon: ResultIcon; label: string; value: string | null; note?: string }[] = [
  { icon: 'a11y', label: 'Lighthouse accessibility', value: '100', note: 'Mobile, live site' },
  {
    icon: 'performance',
    label: 'Lighthouse performance',
    value: '89',
    note: 'Mobile. Was 56 before the swirl fix.',
  },
  {
    icon: 'bundle',
    label: 'Initial JS (gzip)',
    value: '160 KB',
    note: 'Was 198 KB before splitting the first download. The demo’s mock API adds 99 KB.',
  },
  {
    icon: 'coverage',
    label: 'Test coverage (lines)',
    value: '71%',
    note: '158 unit and Storybook tests, all passing.',
  },
];

export const nextSteps = [
  'Connect a real BJJ data source through the Netlify proxy; the app runs on MSW mocks today',
  'Visual regression tests with Playwright screenshots on every pull request',
  'Bring BarChart, Timeline and the newer icons into Figma, with Code Connect',
];
