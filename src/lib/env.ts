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
 * In dev it is its own server (`npm run storybook`, port 6006), so /storybook/ would only hit
 * the app's 404. Override either with VITE_STORYBOOK_URL.
 */
export const storybookUrl =
  env.VITE_STORYBOOK_URL ?? (import.meta.env.DEV ? 'http://localhost:6006/' : '/storybook/');
