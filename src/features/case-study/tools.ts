/**
 * "Built with" data for the case study. Mirrors docs/TOOLS.md. Keep them in sync:
 * add the row there first, then here if it belongs on the page.
 *
 * `logo` is a filename in src/assets/logos/. Drop the official monochrome SVG in with that
 * name and it appears automatically; until then a monogram is shown.
 *
 * `brand` is the tool's own brand color, used as the logo tile background. These hex values are
 * third-party identity data (from Simple Icons, which tracks each brand's published color, or the
 * brand's own guidelines), not Atlas design tokens, so they live here as data and never in
 * component classes. The logo/monogram color on top is picked by `onBrand()` for contrast.
 */
export type ToolCategory = 'Design' | 'AI workflow' | 'Front end' | 'Quality' | 'Delivery';

export interface Tool {
  name: string;
  role: string;
  href: string;
  category: ToolCategory;
  tier: 'core' | 'supporting';
  logo: string;
  /** Brand color, e.g. '#32E6E2'. Omit for tools without a published one (neutral tile). */
  brand?: string;
}

/** WCAG relative luminance of a #RRGGBB color. */
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const contrast = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

/** White or near-black, whichever has more contrast on the brand color (always ≥ 4.5:1). */
export const onBrand = (hex: string) => {
  const l = luminance(hex);
  return contrast(l, 1) >= contrast(l, luminance('#0B0B0F')) ? '#FFFFFF' : '#0B0B0F';
};

export const TOOLS: Tool[] = [
  // Design
  {
    name: 'Figma',
    role: 'Variables, components, Dev Mode',
    href: 'https://help.figma.com',
    category: 'Design',
    tier: 'core',
    logo: 'figma.svg',
    brand: '#F24E1E',
  },
  {
    name: 'Figma MCP',
    role: 'Claude builds and reads the Figma file',
    href: 'https://developers.figma.com/docs/figma-mcp-server/',
    category: 'Design',
    tier: 'core',
    logo: 'figma.svg',
    brand: '#F24E1E',
  },
  {
    name: 'Code Connect',
    role: 'Real React snippets in Dev Mode',
    href: 'https://developers.figma.com/docs/code-connect/',
    category: 'Design',
    tier: 'supporting',
    logo: 'figma.svg',
    brand: '#F24E1E',
  },

  // AI workflow
  {
    name: 'Claude',
    role: 'Design + build partner',
    href: 'https://claude.ai',
    category: 'AI workflow',
    tier: 'core',
    logo: 'claude.svg',
    brand: '#D97757',
  },
  {
    name: 'Claude Code',
    role: 'In-repo agent with project rules + commands',
    href: 'https://docs.claude.com/en/docs/claude-code/overview',
    category: 'AI workflow',
    tier: 'core',
    logo: 'claude.svg',
    brand: '#D97757',
  },
  {
    name: 'Model Context Protocol',
    role: 'Connects Claude to Figma and the browser',
    href: 'https://modelcontextprotocol.io',
    category: 'AI workflow',
    tier: 'supporting',
    logo: 'modelcontextprotocol.svg',
    brand: '#000000',
  },

  // Front end
  {
    name: 'React',
    role: 'UI',
    href: 'https://react.dev',
    category: 'Front end',
    tier: 'core',
    logo: 'react.svg',
    brand: '#61DAFB',
  },
  {
    name: 'TypeScript',
    role: 'Strict types end to end',
    href: 'https://www.typescriptlang.org/docs/',
    category: 'Front end',
    tier: 'core',
    logo: 'typescript.svg',
    brand: '#3178C6',
  },
  {
    name: 'Tailwind CSS v4',
    role: 'Theme generated from design tokens',
    href: 'https://tailwindcss.com/docs',
    category: 'Front end',
    tier: 'core',
    logo: 'tailwindcss.svg',
    brand: '#06B6D4',
  },
  {
    name: 'Base UI',
    role: 'Accessible behavior for interactive components',
    href: 'https://base-ui.com/react/overview/quick-start',
    category: 'Front end',
    tier: 'core',
    logo: 'baseui.svg',
    brand: '#EDEDED',
  },
  {
    name: 'TanStack Query',
    role: 'Server state, caching, retries',
    href: 'https://tanstack.com/query/latest/docs/framework/react/overview',
    category: 'Front end',
    tier: 'core',
    logo: 'tanstack.svg',
    brand: '#ECE8D1',
  },
  {
    name: 'Zod',
    role: 'Validates every API response',
    href: 'https://zod.dev',
    category: 'Front end',
    tier: 'core',
    logo: 'zod.svg',
    brand: '#408AFF',
  },
  {
    name: 'Mock Service Worker',
    role: 'Mock-first API for dev, Storybook, tests',
    href: 'https://mswjs.io/docs',
    category: 'Front end',
    tier: 'core',
    logo: 'mockserviceworker.svg',
    brand: '#FF6A33',
  },
  {
    name: 'Vite',
    role: 'Dev server + build',
    href: 'https://vite.dev/guide/',
    category: 'Front end',
    tier: 'supporting',
    logo: 'vite.svg',
    brand: '#9135FF',
  },
  {
    name: 'React Router',
    role: 'Routing + lazy routes',
    href: 'https://reactrouter.com',
    category: 'Front end',
    tier: 'supporting',
    logo: 'reactrouter.svg',
    brand: '#CA4245',
  },

  // Quality
  {
    name: 'Storybook',
    role: 'Component docs; every story is a test',
    href: 'https://storybook.js.org/docs',
    category: 'Quality',
    tier: 'core',
    logo: 'storybook.svg',
    brand: '#FF4785',
  },
  {
    name: 'Vitest',
    role: 'Unit + story tests',
    href: 'https://vitest.dev',
    category: 'Quality',
    tier: 'core',
    logo: 'vitest.svg',
    brand: '#00FF74',
  },
  {
    name: 'Playwright',
    role: 'End-to-end journeys',
    href: 'https://playwright.dev/docs/intro',
    category: 'Quality',
    tier: 'core',
    logo: 'playwright.svg',
    brand: '#2EAD33',
  },
  {
    name: 'axe-core',
    role: 'Automated accessibility checks',
    href: 'https://github.com/dequelabs/axe-core',
    category: 'Quality',
    tier: 'core',
    logo: 'axe.svg',
  },
  {
    name: 'Lighthouse CI',
    role: 'Performance + a11y budgets',
    href: 'https://github.com/GoogleChrome/lighthouse-ci',
    category: 'Quality',
    tier: 'supporting',
    logo: 'lighthouse.svg',
    brand: '#F44B21',
  },
  {
    name: 'ESLint',
    role: 'Linting incl. jsx-a11y',
    href: 'https://eslint.org/docs/latest/',
    category: 'Quality',
    tier: 'supporting',
    logo: 'eslint.svg',
    brand: '#4B32C3',
  },
  {
    name: 'Prettier',
    role: 'Formatting + Tailwind class order',
    href: 'https://prettier.io/docs/',
    category: 'Quality',
    tier: 'supporting',
    logo: 'prettier.svg',
    brand: '#F7B93E',
  },

  // Delivery
  {
    name: 'Netlify',
    role: 'Hosting + serverless API proxy',
    href: 'https://docs.netlify.com',
    category: 'Delivery',
    tier: 'core',
    logo: 'netlify.svg',
    brand: '#32E6E2',
  },
  {
    name: 'GitHub Actions',
    role: 'CI pipeline',
    href: 'https://docs.github.com/en/actions',
    category: 'Delivery',
    tier: 'core',
    logo: 'githubactions.svg',
    brand: '#2088FF',
  },
  {
    name: 'Dependabot',
    role: 'Grouped dependency updates',
    href: 'https://docs.github.com/en/code-security/dependabot',
    category: 'Delivery',
    tier: 'supporting',
    logo: 'dependabot.svg',
    brand: '#025E8C',
  },
];

export const CATEGORIES: ToolCategory[] = [
  'Design',
  'AI workflow',
  'Front end',
  'Quality',
  'Delivery',
];
