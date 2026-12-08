import { describe, expect, it } from 'vitest';

import { isCorrect } from './useQuiz';

describe('isCorrect', () => {
  it('needs exactly the right options, in any order', () => {
    expect(isCorrect(['a'], ['a'])).toBe(true);
    expect(isCorrect(['a', 'b'], ['b', 'a'])).toBe(true);
    expect(isCorrect(['a', 'b'], ['a'])).toBe(false);
    expect(isCorrect(['a'], ['a', 'c'])).toBe(false);
    expect(isCorrect(['a'], [])).toBe(false);
  });
});
