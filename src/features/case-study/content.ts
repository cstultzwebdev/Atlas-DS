import { storybookUrl } from '@/lib/env';

/**
 * All case-study copy lives here, so you can edit words without touching layout.
 * Anything marked `null` renders as a clearly-labelled placeholder until you fill it in.
 */

export const links = {
  liveApp: '/',
  storybook: storybookUrl,
  figma: 'https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf',
  /** Figma embed. Set the file's sharing to "Anyone with the link can view" or the embed shows a login wall. */
  figmaEmbed:
    'https://embed.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=3-91&embed-host=atlas',
  repo: 'https://github.com/cstultzwebdev/Atlas-DS' as string | null,
  /** Loom / YouTube embed URL or a direct .mp4 (Screen Studio export). */
  video: null as string | null,
  /** WebVTT captions for a direct .mp4 video (WCAG 1.2.2). */
  videoCaptions: null as string | null,
};

export const hero = {
  eyebrow: 'Case study · Design systems · Front-end · AI workflow',
  title: 'Atlas: one source of truth from Figma to production',
  summary:
    'I designed and built a token-driven design system and the app that uses it. Figma variables, Tailwind v4, React components and Storybook all generate from the same tokens, and an AI-assisted workflow is fenced in by tests, so speed doesn’t cost quality.',
};

export const meta = [
  { label: 'Role', value: 'Design, design system, front-end, AI workflow' },
  { label: 'Timeline', value: 'Solo · in progress' },
  { label: 'Stack', value: 'Figma · Tailwind v4 · React 19 · TypeScript · Storybook' },
  { label: 'AI tools', value: 'Claude + Figma MCP · Claude Code' },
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

export const aiWorkflow = {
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
      title: 'The contrast gate caught a generated token',
      body: 'The first dark palette had the input border at 2.93:1. The build failed on its first run, and I bumped it to a lighter primitive (4.64:1).',
    },
    {
      title: 'Figma and code had to agree, so I changed the code',
      body: 'Figma didn’t have the SemiBold weight of the display font. Instead of letting Figma fall back silently, I moved headings to Medium in both Figma and the tokens.',
    },
    {
      title: 'Visual QA caught what structural checks missed',
      body: 'The generated Figma review sheet passed every structural check but showed white strips in dark mode: default frame fills. A screenshot review caught it, and I fixed it at the source.',
    },
    {
      title: 'Designing in dark mode found a token bug the tests couldn’t',
      body: 'Building the dark review sheet showed skeleton loaders disappearing: the generated dark palette made surface-sunken the same color as the page. The contrast gate only checks text pairs, so I fixed the token (ink-950 → ink-800) in Figma and code together.',
    },
  ],
};

/** Fill these in from real runs (Lighthouse, `npm run test:coverage`, bundle analyzer). */
export const results: { label: string; value: string | null }[] = [
  { label: 'Lighthouse accessibility', value: null },
  { label: 'Lighthouse performance', value: null },
  { label: 'Initial JS (gzip)', value: null },
  { label: 'Unit test coverage', value: null },
];

export const nextSteps = [
  'Pick the concept (guitar or jiu-jitsu) and connect the first real third-party API',
  'Add Dialog, Tabs and Select to the system with keyboard-tested stories',
  'Visual regression with Chromatic on every PR',
  'Move Dark to a true Figma variable mode when on a paid plan',
];
