/**
 * The positions API, as plain functions over the GrappleMap graph built by
 * scripts/build-grapplemap.mjs. Runs in the Netlify function (production) and in the MSW mock
 * (dev, Storybook, tests), so both serve exactly the same responses.
 *
 * No DOM, no `@/` alias: the function is type-checked by tsconfig.node.json and bundled from here.
 */

export const FAMILIES = [
  'standing',
  'guard',
  'pins',
  'back',
  'legs',
  'submissions',
  'other',
] as const;
export type Family = (typeof FAMILIES)[number];

/** Joints per player, in GrappleMap order. A pose is 2 players × 23 joints × [x, y, z] in mm. */
export const JOINT_COUNT = 23;
export const POSE_LENGTH = JOINT_COUNT * 2 * 3;

interface Endpoint {
  id: string;
  /** The transition's players are the other way round from the position's. */
  swap: boolean;
  /** The transition is the position's left/right mirror image. */
  mirror: boolean;
}

export interface GrappleMapData {
  source: { name: string; url: string; license: string; credit: string };
  positions: {
    id: string;
    name: string;
    family: string;
    tags: string[];
    named: boolean;
    /** Base-62 text, 2 characters per coordinate. */
    pose: string;
  }[];
  transitions: {
    id: string;
    name: string;
    tags: string[];
    refs: string[];
    properties: string[];
    from: Endpoint;
    to: Endpoint;
    frames: string[];
  }[];
}

export interface PositionSummary {
  id: string;
  name: string;
  family: Family;
  tags: string[];
  pose: number[];
  /** Moves that end here / start here (bidirectional moves count both ways). */
  waysIn: number;
  waysOut: number;
}

export interface TransitionView {
  id: string;
  name: string;
  tags: string[];
  refs: string[];
  /** Whose move it is, when the source says. */
  role: 'top' | 'bottom' | null;
  /**
   * The grappler making the move (0 or 1 in `frames`): the role resolved against who is higher
   * on the mat when it starts. Null when the source doesn't say or they are level.
   */
  actor: 0 | 1 | null;
  /** Played backwards from its recorded direction (a bidirectional move). */
  reversed: boolean;
  from: { id: string; name: string };
  to: { id: string; name: string };
  /** Poses, lined up with this position's players and sides. */
  frames: number[][];
}

export interface PositionDetail extends PositionSummary {
  named: boolean;
  movesOut: TransitionView[];
  movesIn: TransitionView[];
  source: GrappleMapData['source'];
}

export interface ListParams {
  q?: string;
  family?: Family;
  page?: number;
  pageSize?: number;
}

export interface PositionList {
  items: PositionSummary[];
  total: number;
  page: number;
  pageSize: number;
  /** Matches per family for the current search, before the family filter (for filter chips). */
  facets: Record<Family, number>;
}

// ── decoding ─────────────────────────────────────────────────────────────────

const DIGITS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const DIGIT_VALUE = new Map([...DIGITS].map((c, i) => [c, i]));

export function decodePose(encoded: string): number[] {
  if (encoded.length !== POSE_LENGTH * 2) throw new Error('Malformed GrappleMap pose');
  const pose = new Array<number>(POSE_LENGTH);
  for (let i = 0; i < POSE_LENGTH; i++) {
    const v = DIGIT_VALUE.get(encoded[i * 2]!)! * 62 + DIGIT_VALUE.get(encoded[i * 2 + 1]!)!;
    pose[i] = i % 3 === 1 ? v : v - 2000; // x and z are stored +2 m
  }
  return pose;
}

const CORE = 20;
/** The clearly higher grappler (by hips, 12 cm or more), or null when they are level. */
export function topPlayer(pose: readonly number[]): 0 | 1 | null {
  const y0 = pose[CORE * 3 + 1]!;
  const y1 = pose[(JOINT_COUNT + CORE) * 3 + 1]!;
  if (Math.abs(y0 - y1) < 120) return null;
  return y0 > y1 ? 0 : 1;
}

/** Who makes a "top" / "bottom" move, given who is on top. */
export function actorFor(role: 'top' | 'bottom' | null, top: 0 | 1 | null): 0 | 1 | null {
  if (role === null || top === null) return null;
  return role === 'top' ? top : top === 0 ? 1 : 0;
}

// Left/right joint pairs (toe, heel, ankle, knee, hip, shoulder, elbow, wrist, hand, fingers).
const MIRROR_JOINT = Array.from({ length: JOINT_COUNT }, (_, j) =>
  j < 20 ? (j % 2 === 0 ? j + 1 : j - 1) : j,
);

/** Line a transition's frame up with a position: swap the players, then mirror left/right. */
export function align(pose: number[], { swap, mirror }: { swap: boolean; mirror: boolean }) {
  if (!swap && !mirror) return pose;
  const half = JOINT_COUNT * 3;
  const p = swap ? [...pose.slice(half), ...pose.slice(0, half)] : pose;
  if (!mirror) return p;
  const out = new Array<number>(POSE_LENGTH);
  for (let player = 0; player < 2; player++)
    for (let j = 0; j < JOINT_COUNT; j++) {
      const src = (player * JOINT_COUNT + MIRROR_JOINT[j]!) * 3;
      const dst = (player * JOINT_COUNT + j) * 3;
      out[dst] = -p[src]!;
      out[dst + 1] = p[src + 1]!;
      out[dst + 2] = p[src + 2]!;
    }
  return out;
}

type Transition = GrappleMapData['transitions'][number];

/**
 * A transition as the UI sees it: optionally played backwards (bidirectional moves), with every
 * frame lined up (players, sides) with the position at `alignTo`.
 */
export function transitionView(
  t: Transition,
  reversed: boolean,
  alignTo: 'from' | 'to',
  nameOf: (id: string) => string,
): TransitionView {
  const [from, to] = reversed ? [t.to, t.from] : [t.from, t.to];
  const raw = t.frames.map(decodePose);
  const frames = (reversed ? raw.reverse() : raw).map((f) =>
    align(f, alignTo === 'from' ? from : to),
  );
  const role = t.properties.includes('top')
    ? 'top'
    : t.properties.includes('bottom')
      ? 'bottom'
      : null;
  return {
    id: t.id,
    name: t.name,
    tags: t.tags,
    refs: t.refs,
    role,
    actor: actorFor(role, topPlayer(frames[0]!)),
    reversed,
    from: { id: from.id, name: nameOf(from.id) },
    to: { id: to.id, name: nameOf(to.id) },
    frames,
  };
}

// ── queries ──────────────────────────────────────────────────────────────────

const words = (s: string) => s.toLowerCase().replaceAll('_', ' ');

export function createPositionsApi(data: GrappleMapData) {
  const byId = new Map(data.positions.map((p) => [p.id, p]));
  const waysIn = new Map<string, number>();
  const waysOut = new Map<string, number>();
  const bump = (m: Map<string, number>, id: string) => m.set(id, (m.get(id) ?? 0) + 1);
  for (const t of data.transitions) {
    const bidirectional = t.properties.includes('bidirectional');
    bump(waysOut, t.from.id);
    bump(waysIn, t.to.id);
    if (bidirectional) {
      bump(waysOut, t.to.id);
      bump(waysIn, t.from.id);
    }
  }

  const summary = (p: GrappleMapData['positions'][number]): PositionSummary => ({
    id: p.id,
    name: p.name,
    family: (FAMILIES as readonly string[]).includes(p.family) ? (p.family as Family) : 'other',
    tags: p.tags,
    pose: decodePose(p.pose),
    waysIn: waysIn.get(p.id) ?? 0,
    waysOut: waysOut.get(p.id) ?? 0,
  });

  // Best-connected first: the hubs (closed guard, side control…) are where people start.
  const listed = data.positions
    .filter((p) => p.named)
    .map((p) => ({
      p,
      degree: (waysIn.get(p.id) ?? 0) + (waysOut.get(p.id) ?? 0),
      text: words(`${p.name} ${p.tags.join(' ')}`),
    }))
    .sort((a, b) => b.degree - a.degree || a.p.name.localeCompare(b.p.name));

  const nameOf = (id: string) => byId.get(id)?.name ?? '';
  const view = (t: Transition, reversed: boolean, alignTo: 'from' | 'to') =>
    transitionView(t, reversed, alignTo, nameOf);

  return {
    list({ q, family, page = 1, pageSize = 24 }: ListParams = {}): PositionList {
      const terms = q ? words(q).split(/\s+/).filter(Boolean) : [];
      const matches = listed.filter(({ text }) => terms.every((t) => text.includes(t)));
      const facets = Object.fromEntries(FAMILIES.map((f) => [f, 0])) as Record<Family, number>;
      for (const { p } of matches) facets[summary(p).family] += 1;
      const filtered = family ? matches.filter(({ p }) => p.family === family) : matches;
      const size = Math.min(Math.max(1, Math.floor(pageSize)), 100);
      const current = Math.max(1, Math.floor(page));
      return {
        items: filtered.slice((current - 1) * size, current * size).map(({ p }) => summary(p)),
        total: filtered.length,
        page: current,
        pageSize: size,
        facets,
      };
    },

    detail(id: string): PositionDetail | null {
      const p = byId.get(id);
      if (!p) return null;
      const movesOut: TransitionView[] = [];
      const movesIn: TransitionView[] = [];
      for (const t of data.transitions) {
        const bidirectional = t.properties.includes('bidirectional');
        if (t.from.id === id) movesOut.push(view(t, false, 'from'));
        if (t.to.id === id) movesIn.push(view(t, false, 'to'));
        if (bidirectional && t.to.id === id) movesOut.push(view(t, true, 'from'));
        if (bidirectional && t.from.id === id) movesIn.push(view(t, true, 'to'));
      }
      return { ...summary(p), named: p.named, movesOut, movesIn, source: data.source };
    },
  };
}

export type PositionsApi = ReturnType<typeof createPositionsApi>;

/** Shared by the function and the mock so both validate query strings the same way. */
export function parseListParams(search: URLSearchParams): ListParams | { error: string } {
  const family = search.get('family') ?? undefined;
  if (family && !(FAMILIES as readonly string[]).includes(family)) {
    return { error: `Unknown family "${family}". Use one of: ${FAMILIES.join(', ')}.` };
  }
  const num = (key: string) => {
    const v = search.get(key);
    return v === null ? undefined : Number(v);
  };
  const page = num('page');
  const pageSize = num('pageSize');
  if ([page, pageSize].some((n) => n !== undefined && (!Number.isFinite(n) || n < 1))) {
    return { error: 'page and pageSize must be positive numbers.' };
  }
  return {
    q: search.get('q')?.trim() || undefined,
    family: family as Family | undefined,
    page,
    pageSize,
  };
}
