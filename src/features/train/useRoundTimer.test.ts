import { describe, expect, it } from 'vitest';

import { initialState, timerReducer, type TimerState } from './useRoundTimer';

const config = { rounds: 2, workSeconds: 2, restSeconds: 1 };
const reduce = timerReducer(config);
const ticks = (s: TimerState, n: number) =>
  Array.from({ length: n }).reduce<TimerState>((acc) => reduce(acc, { type: 'tick' }), s);

describe('timerReducer', () => {
  it('starts in round 1 of work', () => {
    expect(reduce(initialState(config), { type: 'start' })).toEqual({
      phase: 'work',
      round: 1,
      remaining: 2,
      running: true,
    });
  });

  it('runs work → rest → work → done', () => {
    let s = reduce(initialState(config), { type: 'start' });
    s = ticks(s, 2);
    expect(s).toMatchObject({ phase: 'rest', round: 1, remaining: 1 });
    s = ticks(s, 1);
    expect(s).toMatchObject({ phase: 'work', round: 2, remaining: 2 });
    s = ticks(s, 2);
    expect(s).toMatchObject({ phase: 'done', running: false });
  });

  it('ignores ticks while paused', () => {
    const s = reduce(reduce(initialState(config), { type: 'start' }), { type: 'pause' });
    expect(ticks(s, 5)).toEqual(s);
  });
});
