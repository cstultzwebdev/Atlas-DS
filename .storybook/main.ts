import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(ts|tsx)'],
  addons: [
    '@storybook/addon-docs',
    '@storybook/addon-a11y', // axe checks in the panel + fails tests on violations
    '@storybook/addon-themes', // light/dark toolbar switch
    '@storybook/addon-designs', // embeds the Figma frame next to each story
    '@storybook/addon-vitest', // run stories as tests from the UI
  ],
  framework: { name: '@storybook/react-vite', options: {} },
  staticDirs: ['../public'], // serves mockServiceWorker.js for MSW
  docs: { defaultName: 'Docs' },
  typescript: { reactDocgen: 'react-docgen-typescript' },
};

export default config;
