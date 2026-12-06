import { describe, expect, it } from 'vitest';

import { entries } from '@/mocks/data';

import { makeQuestion } from './useQuiz';

// Deterministic PRNG so the test is stable.
const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

describe('makeQuestion', () => {
  it('returns the requested number of unique options including the answer', () => {
    const q = makeQuestion(entries, 4, seeded(42))!;
    expect(q.options).toHaveLength(4);
    expect(new Set(q.options.map((o) => o.id)).size).toBe(4);
    expect(q.options).toContain(q.answer);
  });

  it('returns null when the pool is too small', () => {
    expect(makeQuestion(entries.slice(0, 2), 3)).toBeNull();
  });
});
