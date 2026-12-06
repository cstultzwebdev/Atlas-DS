/**
 * "Built with" data for the case study. Mirrors docs/TOOLS.md. Keep them in sync:
 * add the row there first, then here if it belongs on the page.
 *
 * `logo` is a filename in src/assets/logos/. Drop the official monochrome SVG in with that
 * name and it appears automatically; until then a monogram is shown.
 */
export type ToolCategory = 'Design' | 'AI workflow' | 'Front end' | 'Quality' | 'Delivery';

export interface Tool {
  name: string;
  role: string;
  href: string;
  category: ToolCategory;
  tier: 'core' | 'supporting';
  logo: string;
}

export const TOOLS: Tool[] = [
  // Design
  { name: 'Figma', role: 'Variables, components, Dev Mode', href: 'https://help.figma.com', category: 'Design', tier: 'core', logo: 'figma.svg' },
  { name: 'Figma MCP', role: 'Claude builds and reads the Figma file', href: 'https://developers.figma.com/docs/figma-mcp-server/', category: 'Design', tier: 'core', logo: 'figma.svg' },
  { name: 'Code Connect', role: 'Real React snippets in Dev Mode', href: 'https://developers.figma.com/docs/code-connect/', category: 'Design', tier: 'supporting', logo: 'figma.svg' },

  // AI workflow
  { name: 'Claude', role: 'Design + build partner', href: 'https://claude.ai', category: 'AI workflow', tier: 'core', logo: 'claude.svg' },
  { name: 'Claude Code', role: 'In-repo agent with project rules + commands', href: 'https://docs.claude.com/en/docs/claude-code/overview', category: 'AI workflow', tier: 'core', logo: 'claude.svg' },
  { name: 'Model Context Protocol', role: 'Connects Claude to Figma and the browser', href: 'https://modelcontextprotocol.io', category: 'AI workflow', tier: 'supporting', logo: 'modelcontextprotocol.svg' },

  // Front end
  { name: 'React', role: 'UI', href: 'https://react.dev', category: 'Front end', tier: 'core', logo: 'react.svg' },
  { name: 'TypeScript', role: 'Strict types end to end', href: 'https://www.typescriptlang.org/docs/', category: 'Front end', tier: 'core', logo: 'typescript.svg' },
  { name: 'Tailwind CSS v4', role: 'Theme generated from design tokens', href: 'https://tailwindcss.com/docs', category: 'Front end', tier: 'core', logo: 'tailwindcss.svg' },
  { name: 'Base UI', role: 'Accessible behavior for interactive components', href: 'https://base-ui.com/react/overview/quick-start', category: 'Front end', tier: 'core', logo: 'baseui.svg' },
  { name: 'TanStack Query', role: 'Server state, caching, retries', href: 'https://tanstack.com/query/latest/docs/framework/react/overview', category: 'Front end', tier: 'core', logo: 'tanstack.svg' },
  { name: 'Zod', role: 'Validates every API response', href: 'https://zod.dev', category: 'Front end', tier: 'core', logo: 'zod.svg' },
  { name: 'Mock Service Worker', role: 'Mock-first API for dev, Storybook, tests', href: 'https://mswjs.io/docs', category: 'Front end', tier: 'core', logo: 'mockserviceworker.svg' },
  { name: 'Vite', role: 'Dev server + build', href: 'https://vite.dev/guide/', category: 'Front end', tier: 'supporting', logo: 'vite.svg' },
  { name: 'React Router', role: 'Routing + lazy routes', href: 'https://reactrouter.com', category: 'Front end', tier: 'supporting', logo: 'reactrouter.svg' },

  // Quality
  { name: 'Storybook', role: 'Component docs; every story is a test', href: 'https://storybook.js.org/docs', category: 'Quality', tier: 'core', logo: 'storybook.svg' },
  { name: 'Vitest', role: 'Unit + story tests', href: 'https://vitest.dev', category: 'Quality', tier: 'core', logo: 'vitest.svg' },
  { name: 'Playwright', role: 'End-to-end journeys', href: 'https://playwright.dev/docs/intro', category: 'Quality', tier: 'core', logo: 'playwright.svg' },
  { name: 'axe-core', role: 'Automated accessibility checks', href: 'https://github.com/dequelabs/axe-core', category: 'Quality', tier: 'core', logo: 'axe.svg' },
  { name: 'Lighthouse CI', role: 'Performance + a11y budgets', href: 'https://github.com/GoogleChrome/lighthouse-ci', category: 'Quality', tier: 'supporting', logo: 'lighthouse.svg' },
  { name: 'ESLint', role: 'Linting incl. jsx-a11y', href: 'https://eslint.org/docs/latest/', category: 'Quality', tier: 'supporting', logo: 'eslint.svg' },
  { name: 'Prettier', role: 'Formatting + Tailwind class order', href: 'https://prettier.io/docs/', category: 'Quality', tier: 'supporting', logo: 'prettier.svg' },

  // Delivery
  { name: 'Netlify', role: 'Hosting + serverless API proxy', href: 'https://docs.netlify.com', category: 'Delivery', tier: 'core', logo: 'netlify.svg' },
  { name: 'GitHub Actions', role: 'CI pipeline', href: 'https://docs.github.com/en/actions', category: 'Delivery', tier: 'core', logo: 'githubactions.svg' },
  { name: 'Dependabot', role: 'Grouped dependency updates', href: 'https://docs.github.com/en/code-security/dependabot', category: 'Delivery', tier: 'supporting', logo: 'dependabot.svg' },
];

export const CATEGORIES: ToolCategory[] = ['Design', 'AI workflow', 'Front end', 'Quality', 'Delivery'];
