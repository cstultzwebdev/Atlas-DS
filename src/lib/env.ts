import { z } from 'zod';

/**
 * Typed, validated client env. Fails fast at startup with a readable error
 * instead of undefined behaviour deep inside a request.
 */
const EnvSchema = z.object({
  VITE_API_BASE_URL: z.string().default('/api'),
  VITE_USE_MOCKS: z
    .enum(['true', 'false'])
    .default('true')
    .transform((v) => v === 'true'),
  VITE_STORYBOOK_URL: z.string().optional(),
});

export const env = EnvSchema.parse(import.meta.env);

/**
 * Where "Storybook" links point. Deployed, Storybook is built into /storybook/ (netlify.toml).
 * In dev there is no /storybook/ (it would hit the app's 404), and localhost:6006 only works
 * while `npm run storybook` is running, so dev links go to the deployed Storybook instead.
 * Set VITE_STORYBOOK_URL=http://localhost:6006/ to preview local Storybook changes.
 */
const DEPLOYED_STORYBOOK = 'https://atlas-ds.netlify.app/storybook/';

export const storybookUrl =
  env.VITE_STORYBOOK_URL ?? (import.meta.env.DEV ? DEPLOYED_STORYBOOK : '/storybook/');
