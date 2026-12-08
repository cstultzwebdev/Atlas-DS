import { describe, expect, it } from 'vitest';

import type { GrappleMapData } from './grapplemap';
import sample from './grapplemap.sample.json';
import { createQuiz, parseQuestionParams, QUIZ_KINDS } from './quiz';

const quiz = createQuiz(sample as GrappleMapData);

describe('createQuiz', () => {
  it('makes every kind of question, with the answers among the options', () => {
    for (const kind of QUIZ_KINDS) {
      for (let seed = 0; seed < 20; seed++) {
        const q = quiz.question({ kind, seed })!;
        expect(q.kind).toBe(kind);
        const ids = q.options.map((o) => o.id);
        expect(new Set(ids).size).toBe(ids.length);
        expect(new Set(q.options.map((o) => o.label.toLowerCase())).size).toBe(ids.length);
        expect(q.answers.every((a) => ids.includes(a))).toBe(true);
        if (!q.multiple) expect(q.answers).toHaveLength(1);
      }
    }
  });

  it('is deterministic for a seed', () => {
    expect(quiz.question({ seed: 42 })).toEqual(quiz.question({ seed: 42 }));
    expect(quiz.question({ seed: 42 })!.id).not.toBe(quiz.question({ seed: 43 })!.id);
  });

  it('shows the start of a move but not the end in "where next"', () => {
    const q = quiz.question({ kind: 'where-next', seed: 3 })!;
    expect(q.animation!.frames.length).toBeGreaterThanOrEqual(2);
    expect(q.animation!.frames.length).toBeLessThan(q.reveal!.frames.length);
    expect(q.options.every((o) => o.pose)).toBe(true);
  });

  it('only uses moves out of the position as right answers in "moves from"', () => {
    const q = quiz.question({ kind: 'moves-from', seed: 1 })!;
    expect(q.multiple).toBe(true);
    expect(q.prompt).toContain(`Click the ${q.answers.length} moves`);
  });

  it('returns null when a family has no positions', () => {
    expect(quiz.question({ kind: 'name-position', family: 'legs', seed: 1 })).toBeNull();
  });
});

describe('parseQuestionParams', () => {
  it('validates kind, family and seed', () => {
    expect(parseQuestionParams(new URLSearchParams('seed=5&kind=which-move'))).toEqual({
      kind: 'which-move',
      family: undefined,
      seed: 5,
    });
    expect(parseQuestionParams(new URLSearchParams('seed=5&kind=trivia'))).toHaveProperty('error');
    expect(parseQuestionParams(new URLSearchParams('seed=-1'))).toHaveProperty('error');
    expect(parseQuestionParams(new URLSearchParams(''))).toHaveProperty('error');
  });
});
