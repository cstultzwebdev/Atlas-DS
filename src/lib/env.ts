/**
 * Typed, validated client env. Fails fast at startup with a readable error
 * instead of undefined behaviour deep inside a request.
 *
 * Hand-validated on purpose: nearly every module imports this file, so using Zod here put
 * all of Zod in the first download. Zod now loads only with the pages that parse API data.
 */
interface Env {
  VITE_API_BASE_URL: string;
  VITE_USE_MOCKS: boolean;
  VITE_STORYBOOK_URL?: string;
}

function readEnv(raw: Record<string, unknown>): Env {
  const text = (key: string): string | undefined => {
    const value = raw[key];
    if (value === undefined || value === '') return undefined;
    if (typeof value !== 'string') throw new Error(`Invalid env: ${key} must be a string.`);
    return value;
  };
  const mocks = text('VITE_USE_MOCKS') ?? 'true';
  if (mocks !== 'true' && mocks !== 'false') {
    throw new Error(`Invalid env: VITE_USE_MOCKS must be "true" or "false", got "${mocks}".`);
  }
  return {
    VITE_API_BASE_URL: text('VITE_API_BASE_URL') ?? '/api',
    VITE_USE_MOCKS: mocks === 'true',
    VITE_STORYBOOK_URL: text('VITE_STORYBOOK_URL'),
  };
}

export const env = readEnv(import.meta.env);

/**
 * Where "Storybook" links point. Deployed, Storybook is built into /storybook/ (netlify.toml).
 * In dev there is no /storybook/ (it would hit the app's 404), and localhost:6006 only works
 * while `npm run storybook` is running, so dev links go to the deployed Storybook instead.
 * Set VITE_STORYBOOK_URL=http://localhost:6006/ to preview local Storybook changes.
 */
const DEPLOYED_STORYBOOK = 'https://atlas-ds.netlify.app/storybook/';

export const storybookUrl =
  env.VITE_STORYBOOK_URL ?? (import.meta.env.DEV ? DEPLOYED_STORYBOOK : '/storybook/');
