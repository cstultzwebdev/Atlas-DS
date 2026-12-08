import { describe, expect, it } from 'vitest';

import type { GrappleMapData } from './grapplemap';
import data from './grapplemap.generated.json';
import { createPaths, parsePathParams, PATH_GOALS } from './path';

const paths = createPaths(data as GrappleMapData);
const familyOf = new Map(data.positions.map((p) => [p.id, p.family]));

describe('createPaths', () => {
  it('lists named positions to pick from, sorted by name', () => {
    const places = paths.places();
    expect(places.length).toBeGreaterThan(500);
    expect(places.every((p) => p.name.trim().length > 0)).toBe(true);
    const names = places.map((p) => p.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });

  it('finds the shortest routes, chained into one animation', () => {
    const result = paths.find({ from: 'staredown', goal: 'back' });
    if ('error' in result) throw new Error(result.error);
    expect(result.distance).toBe(4);
    expect(result.routes.length).toBe(3);
    for (const route of result.routes) {
      expect(route.moves).toBe(route.steps.length);
      expect(route.steps[0]!.from.id).toBe('staredown');
      expect(familyOf.get(route.end.id)).toBe('back');
      route.steps.forEach((s, i) => {
        if (i === 0) return expect(s.frameStart).toBe(0);
        expect(s.from.id).toBe(route.steps[i - 1]!.to.id);
        expect(s.frameStart).toBe(route.steps[i - 1]!.frameEnd);
      });
      expect(route.steps.at(-1)!.frameEnd).toBe(route.frames.length - 1);
    }
  });

  it('returns routes that differ in the positions they pass through, shortest first', () => {
    const result = paths.find({ from: 'mount', goal: 'guard' });
    if ('error' in result) throw new Error(result.error);
    const keys = result.routes.map((r) => r.steps.map((s) => s.to.id).join('>'));
    expect(new Set(keys).size).toBe(keys.length);
    const lengths = result.routes.map((r) => r.moves);
    expect(lengths).toEqual([...lengths].sort((a, b) => a - b));
    expect(lengths[0]).toBe(result.distance);
  });

  it('never passes through a position twice, and never uses a tap', () => {
    for (const goal of PATH_GOALS) {
      const result = paths.find({ from: 'staredown', goal });
      if ('error' in result) throw new Error(result.error);
      for (const route of result.routes) {
        const seen = ['staredown', ...route.steps.map((s) => s.to.id)];
        expect(new Set(seen).size).toBe(seen.length);
        expect(route.steps.some((s) => s.kind === 'tap')).toBe(false);
      }
    }
  });

  it('reaches a specific position, and says when it is already there or out of reach', () => {
    const direct = paths.find({ from: 'staredown', to: 'mount' });
    if ('error' in direct) throw new Error(direct.error);
    expect(direct.routes[0]!.end.id).toBe('mount');

    const there = paths.find({ from: 'mount', to: 'mount' });
    if ('error' in there) throw new Error(there.error);
    expect(there.distance).toBe(0);
    expect(there.routes).toHaveLength(0);

    // GrappleMap has no way back to the feet from mount.
    const none = paths.find({ from: 'mount', to: 'staredown' });
    if ('error' in none) throw new Error(none.error);
    expect(none.distance).toBeNull();
    expect(none.routes).toHaveLength(0);
  });

  it('is deterministic', () => {
    const a = paths.find({ from: 'north-south', goal: 'submissions' });
    const b = paths.find({ from: 'north-south', goal: 'submissions' });
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });

  it('rejects unknown positions', () => {
    expect('error' in paths.find({ from: 'nope', goal: 'guard' })).toBe(true);
    expect('error' in paths.find({ from: 'mount', to: 'nope' })).toBe(true);
  });
});

describe('parsePathParams', () => {
  const parse = (q: string) => parsePathParams(new URLSearchParams(q));

  it('accepts a position or a goal', () => {
    expect(parse('from=mount&goal=guard')).toEqual({
      from: 'mount',
      to: undefined,
      goal: 'guard',
      limit: undefined,
    });
    expect(parse('from=mount&to=north-south&limit=2')).toEqual({
      from: 'mount',
      to: 'north-south',
      goal: undefined,
      limit: 2,
    });
  });

  it('rejects bad input', () => {
    for (const q of [
      '',
      'from=mount',
      'from=mount&to=a&goal=guard',
      'from=mount&goal=other',
      'from=mount&goal=guard&limit=9',
      'from=Mount!&goal=guard',
    ])
      expect('error' in parse(q)).toBe(true);
  });
});
