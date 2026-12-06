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
});

export const env = EnvSchema.parse(import.meta.env);
