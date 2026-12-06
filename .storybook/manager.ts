import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming';

addons.setConfig({
  theme: create({
    base: 'dark',
    brandTitle: 'Atlas Design System',
    brandUrl: '/',
    brandImage: '/favicon.svg',
    brandTarget: '_self',
    colorPrimary: '#7C86FF',
    colorSecondary: '#615FFF',
    appBg: '#030712',
    appContentBg: '#101828',
    appBorderColor: '#1E2939',
    barBg: '#101828',
    fontBase: '"Inter", system-ui, sans-serif',
    fontCode: '"JetBrains Mono", monospace',
  }),
});
