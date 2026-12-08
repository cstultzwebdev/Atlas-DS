import { describe, expect, it } from 'vitest';

import type { GrappleMapData } from './grapplemap';
import data from './grapplemap.generated.json';
import { createRolls, parseRollParams, type RollStyle } from './roll';

const rolls = createRolls(data as GrappleMapData);

describe('createRolls', () => {
  it('chains moves into one continuous animation', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const r = rolls.roll({ seed, moves: 16 });
      expect(r.steps.length).toBeGreaterThan(3);
      // Each step starts where the last one ended, and positions connect.
      r.steps.forEach((s, i) => {
        if (i === 0) return expect(s.from.id).toBe('staredown');
        const prev = r.steps[i - 1]!;
        expect(s.frameStart).toBe(prev.frameEnd);
        expect(s.from.id).toBe(prev.to.id);
      });
      expect(r.steps.at(-1)!.frameEnd).toBe(r.frames.length - 1);
    }
  });

  it('never undoes the previous move or loops straight back', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const { steps } = rolls.roll({ seed, moves: 20 });
      for (let i = 1; i < steps.length; i++) {
        if (steps[i]!.kind === 'tap') continue;
        expect(steps[i]!.move.id === steps[i - 1]!.move.id).toBe(false);
        expect(steps[i]!.to.id === steps[i - 1]!.from.id).toBe(false);
      }
    }
  });

  it('usually ends in a tap, except in flow style', () => {
    const tapped = (style: RollStyle) =>
      Array.from({ length: 40 }, (_, i) => rolls.roll({ seed: i + 1, style })).filter(
        (r) => r.result.kind === 'tap',
      ).length;
    expect(tapped('hunt')).toBeGreaterThan(30);
    expect(tapped('flow')).toBe(0);
  });

  it('ends a tapped roll on the submission, with its name', () => {
    const r = Array.from({ length: 20 }, (_, i) => rolls.roll({ seed: i + 1, style: 'hunt' })).find(
      (x) => x.result.kind === 'tap',
    )!;
    const last = r.steps.at(-1)!;
    expect(last.kind).toBe('tap');
    expect(r.result.kind === 'tap' && r.result.submission.id).toBe(last.from.id);
  });

  it('names what was caught on the tapping player', () => {
    const tapped = Array.from({ length: 60 }, (_, i) => rolls.roll({ seed: i + 1, style: 'hunt' }))
      .map((r) => r.result)
      .filter((r) => r.kind === 'tap');
    const choke = tapped.find((r) => /rnc|choke|triangle|darce/.test(r.submission.name));
    expect(choke?.target).toMatchObject({ part: 'neck', joints: [10, 11, 21, 22] });
    for (const r of tapped) {
      if (!r.target || r.winner === null) continue;
      expect(r.target.player).toBe(1 - r.winner);
    }
  });

  it('is deterministic for a seed', () => {
    expect(rolls.roll({ seed: 7 })).toEqual(rolls.roll({ seed: 7 }));
  });
});

describe('parseRollParams', () => {
  it('validates seed, style and length', () => {
    expect(parseRollParams(new URLSearchParams('seed=3&style=hunt&moves=12'))).toEqual({
      seed: 3,
      style: 'hunt',
      moves: 12,
    });
    expect(parseRollParams(new URLSearchParams('seed=3&style=gi'))).toHaveProperty('error');
    expect(parseRollParams(new URLSearchParams('seed=3&moves=500'))).toHaveProperty('error');
    expect(parseRollParams(new URLSearchParams(''))).toHaveProperty('error');
  });
});
