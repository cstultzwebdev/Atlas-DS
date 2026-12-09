/// <reference types="vitest/config" />
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import tailwindcss from '@tailwindcss/vite';
import { playwright } from '@vitest/browser-playwright';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': path.resolve(dirname, 'src') },
  },
  build: {
    sourcemap: true,
    rollupOptions: {
      output: {
        // React + router change rarely, so they get their own long-cached file. A deploy that
        // only touches app code then re-downloads the small app chunk, not the whole runtime.
        manualChunks(id) {
          if (/[\\/]node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/.test(id)) {
            return 'react';
          }
        },
      },
    },
  },
  // Pre-bundle deps that are only reached through lazy imports. Discovered mid-run, they make Vite
  // reload, and Storybook tests running at that moment fail to load (seen in CI).
  optimizeDeps: {
    include: ['@base-ui/react/collapsible', '@tanstack/react-query-devtools'],
  },
  test: {
    // On GitHub, failing tests also show as annotations on the run and the PR diff.
    reporters: process.env.GITHUB_ACTIONS ? ['default', 'github-actions'] : ['default'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.stories.tsx',
        // Code Connect templates run inside Figma, never in the app.
        'src/**/*.figma.ts',
        // Barrel files only re-export; they hold no logic to test.
        'src/**/index.ts',
        'src/mocks/**',
        'src/main.tsx',
      ],
    },
    projects: [
      {
        // Fast unit + component tests in jsdom.
        extends: true,
        test: {
          name: 'unit',
          environment: 'jsdom',
          include: ['src/**/*.test.{ts,tsx}'],
          setupFiles: ['./src/test/setup.ts'],
        },
      },
      {
        // Every story becomes a test: renders, runs play() interactions, and fails on axe a11y violations.
        extends: true,
        plugins: [storybookTest({ configDir: path.join(dirname, '.storybook') })],
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }],
          },
          setupFiles: ['.storybook/vitest.setup.ts'],
        },
      },
    ],
  },
});
