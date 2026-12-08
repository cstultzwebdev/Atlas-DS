import { describe, expect, it } from 'vitest';

import { cameraFor, poseAt, project } from '../pose';

import {
  align,
  createPositionsApi,
  decodePose,
  FAMILIES,
  parseListParams,
  POSE_LENGTH,
  type GrappleMapData,
} from './grapplemap';
import sample from './grapplemap.sample.json';

const data = sample as GrappleMapData;
const api = createPositionsApi(data);
const HUB = 'distance-closed-guard';

/** Max joint distance (m) between two poses after each is put in its own camera frame. */
function shapeDistance(a: number[], b: number[]) {
  const pa = project(a, cameraFor(a));
  const pb = project(b, cameraFor(b));
  const heads = pa.heads.map((h, i) => Math.hypot(h.cx - pb.heads[i]!.cx, h.cy - pb.heads[i]!.cy));
  return Math.max(...heads);
}

describe('decodePose', () => {
  it('turns GrappleMap base-62 text into 138 millimetre coordinates', () => {
    const pose = decodePose(data.positions[0]!.pose);
    expect(pose).toHaveLength(POSE_LENGTH);
    expect(pose.every(Number.isInteger)).toBe(true);
    // Heads (y) are above the mat and below 2.5 m.
    expect(pose[22 * 3 + 1]).toBeGreaterThan(0);
    expect(pose[22 * 3 + 1]).toBeLessThan(2500);
  });

  it('rejects malformed input', () => {
    expect(() => decodePose('abc')).toThrow();
  });
});

describe('align', () => {
  const pose = decodePose(data.positions[0]!.pose);

  it('swaps players and mirrors left/right, and both undo themselves', () => {
    const both = { swap: true, mirror: true };
    expect(align(align(pose, both), both)).toEqual(pose);
    expect(align(pose, { swap: false, mirror: false })).toBe(pose);
    const swapped = align(pose, { swap: true, mirror: false });
    expect(swapped.slice(0, 69)).toEqual(pose.slice(69));
  });
});

describe('list', () => {
  it('orders by connectedness and reports totals and facets', () => {
    const list = api.list();
    expect(list.items[0]!.id).toBe(HUB);
    expect(list.total).toBe(data.positions.filter((p) => p.named).length);
    expect(Object.keys(list.facets)).toEqual([...FAMILIES]);
    expect(Object.values(list.facets).reduce((a, b) => a + b, 0)).toBe(list.total);
  });

  it('searches names and tags, underscores or not', () => {
    const byTag = api.list({ q: 'closed guard' });
    expect(byTag.items.length).toBeGreaterThan(0);
    expect(
      byTag.items.every((p) =>
        `${p.name} ${p.tags.join(' ')}`.replaceAll('_', ' ').includes('closed guard'),
      ),
    ).toBe(true);
    expect(api.list({ q: 'zzz nothing' }).total).toBe(0);
  });

  it('filters by family but keeps facets for the whole search', () => {
    const all = api.list();
    const guard = api.list({ family: 'guard' });
    expect(guard.items.every((p) => p.family === 'guard')).toBe(true);
    expect(guard.facets).toEqual(all.facets);
  });

  it('paginates', () => {
    const page2 = api.list({ page: 2, pageSize: 3 });
    expect(page2.items.map((p) => p.id)).toEqual(
      api
        .list()
        .items.slice(3, 6)
        .map((p) => p.id),
    );
    expect(page2.page).toBe(2);
  });
});

describe('detail', () => {
  it('returns null for an unknown id', () => {
    expect(api.detail('nope')).toBeNull();
  });

  it('lines every move up with the position on screen', () => {
    const hub = api.detail(HUB)!;
    expect(hub.movesOut.length).toBeGreaterThan(0);
    for (const m of hub.movesOut) {
      expect(m.from.id).toBe(HUB);
      expect(shapeDistance(m.frames[0]!, hub.pose)).toBeLessThan(0.1);
    }
    for (const m of hub.movesIn) {
      expect(m.to.id).toBe(HUB);
      expect(shapeDistance(m.frames.at(-1)!, hub.pose)).toBeLessThan(0.1);
    }
  });
});

describe('parseListParams', () => {
  it('validates the query string', () => {
    expect(parseListParams(new URLSearchParams('family=guard&page=2'))).toEqual({
      q: undefined,
      family: 'guard',
      page: 2,
      pageSize: undefined,
    });
    expect(parseListParams(new URLSearchParams('family=gi'))).toHaveProperty('error');
    expect(parseListParams(new URLSearchParams('page=0'))).toHaveProperty('error');
  });
});

describe('poseAt', () => {
  it('interpolates between recorded frames and clamps at the ends', () => {
    const a = new Array(POSE_LENGTH).fill(0);
    const b = new Array(POSE_LENGTH).fill(100);
    expect(poseAt([a, b], 0.5)[0]).toBe(50);
    expect(poseAt([a, b], -1)[0]).toBe(0);
    expect(poseAt([a, b], 9)[0]).toBe(100);
  });
});
