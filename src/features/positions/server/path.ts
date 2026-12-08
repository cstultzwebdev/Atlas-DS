/**
 * The path finder: the fewest moves from one position to another (or to anywhere in a family,
 * such as "any guard" to escape a pin, or "any submission"), through the GrappleMap graph.
 *
 * Ties are common (there are usually several equally short ways), so it collects every route of
 * the shortest length (and up to two moves longer when there are too few), prefers routes through named
 * positions and named moves, and returns up to three that differ in the positions they pass
 * through. Each route's frames are chained like a roll's, so it plays as one continuous animation.
 * No randomness: the same question always gets the same answer, so responses can be cached.
 */
import { FAMILIES, topPlayer, type Family, type GrappleMapData } from './grapplemap';
import { createGraph, type Edge, type Player, type SequenceStep } from './graph';

/** Families you can ask to reach (every family but the catch-all "other"). */
export const PATH_GOALS = FAMILIES.filter((f) => f !== 'other') as Exclude<Family, 'other'>[];
export type PathGoal = (typeof PATH_GOALS)[number];

export interface PathParams {
  from: string;
  /** A position id, or `goal` for anywhere in a family. One of the two is required. */
  to?: string;
  goal?: PathGoal;
  /** How many routes to return, 1–5. */
  limit?: number;
}

export interface Route {
  id: string;
  moves: number;
  /** The position the route ends on (the goal family's member it reaches). */
  end: { id: string; name: string };
  frames: number[][];
  steps: SequenceStep[];
}

export interface PathResult {
  from: { id: string; name: string };
  target: { kind: 'position'; id: string; name: string } | { kind: 'goal'; goal: PathGoal };
  /** Fewest moves needed; 0 when `from` already is the target, null when it can't be reached. */
  distance: number | null;
  routes: Route[];
}

export interface Place {
  id: string;
  name: string;
  family: Family;
}

/** Keep the search bounded on a densely connected graph (thousands of equal routes). */
const MAX_CANDIDATES = 400;
const MAX_EXPANSIONS = 50_000;
/** Longer alternatives are offered at most this many moves past the shortest. */
const MAX_SLACK = 2;

export function createPaths(data: GrappleMapData) {
  const graph = createGraph(data);
  const { byId, name, out, distancesTo, kindOf, actorOf, alignedFrames, startPose } = graph;
  const ref = (id: string) => ({ id, name: name(id) });
  const familyOf = (id: string) => byId.get(id)?.family as Family | undefined;

  const members = new Map<PathGoal, string[]>(
    PATH_GOALS.map((g) => [g, data.positions.filter((p) => p.family === g).map((p) => p.id)]),
  );
  // Distance tables are reused across requests: one per target.
  const tables = new Map<string, Map<string, number>>();
  const table = (key: string, targets: string[]) => {
    let t = tables.get(key);
    if (!t) {
      t = distancesTo(targets);
      if (tables.size > 200) tables.clear();
      tables.set(key, t);
    }
    return t;
  };

  /** Every simple route from `from` into `targets` of at most `budget` moves. */
  function enumerate(
    from: string,
    targets: Set<string>,
    dist: Map<string, number>,
    budget: number,
  ) {
    const found: Edge[][] = [];
    let expansions = 0;
    const path: Edge[] = [];
    const visited = new Set([from]);
    const walk = (here: string) => {
      if (found.length >= MAX_CANDIDATES || ++expansions > MAX_EXPANSIONS) return;
      for (const e of out.get(here) ?? []) {
        if (e.tap || visited.has(e.to)) continue;
        const left = dist.get(e.to);
        if (left === undefined || path.length + 1 + left > budget) continue;
        path.push(e);
        if (targets.has(e.to)) found.push([...path]);
        else {
          visited.add(e.to);
          walk(e.to);
          visited.delete(e.to);
        }
        path.pop();
      }
    };
    walk(from);
    return found;
  }

  /** Higher is better: routes a coach would describe, through positions with names. */
  function score(route: Edge[]) {
    let s = 0;
    for (const e of route) {
      if (!/^\.*$/.test(e.t.name.trim())) s += 1;
      if (byId.get(e.to)?.named) s += 1;
      if (e.t.properties.includes('detailed')) s += 0.25;
      if (e.t.refs.length) s += 0.25;
    }
    return s / route.length;
  }

  /** Up to `limit` routes, shortest first, that differ in the positions they go through. */
  function choose(candidates: Edge[][], limit: number) {
    const ranked = candidates
      .map((r, i) => ({ r, i, s: score(r) }))
      .sort((a, b) => a.r.length - b.r.length || b.s - a.s || a.i - b.i);
    const chosen: Edge[][] = [];
    const seen = new Set<string>();
    for (const { r } of ranked) {
      const key = r.map((e) => e.to).join('>');
      if (seen.has(key)) continue;
      seen.add(key);
      chosen.push(r);
      if (chosen.length >= limit) break;
    }
    return chosen;
  }

  /** Frames and steps for a route, chained from the start position's pose. */
  function animate(from: string, route: Edge[]): Route {
    let pose = startPose(from);
    const frames: number[][] = [pose];
    const steps: SequenceStep[] = [];
    let here = from;
    for (const e of route) {
      const actor: Player | null = actorOf(e, topPlayer(pose));
      const frameStart = frames.length - 1;
      frames.push(...alignedFrames(pose, e).slice(1));
      pose = frames.at(-1)!;
      steps.push({
        move: { id: e.t.id, name: e.t.name.trim() },
        kind: kindOf(e),
        actor,
        from: ref(here),
        to: ref(e.to),
        frameStart,
        frameEnd: frames.length - 1,
      });
      here = e.to;
    }
    return {
      id: [from, ...route.map((e) => `${e.t.id}${e.reversed ? '~' : ''}`)].join('/'),
      moves: route.length,
      end: ref(here),
      frames,
      steps,
    };
  }

  return {
    /** Named positions you can start from or aim for, by name. */
    places(): Place[] {
      return data.positions
        .filter((p) => p.named && (out.has(p.id) || graph.edges.some((e) => e.to === p.id)))
        .map((p) => ({ id: p.id, name: p.name, family: p.family as Family }))
        .sort((a, b) => a.name.localeCompare(b.name));
    },

    find({
      from,
      to,
      goal,
      limit = 3,
    }: PathParams): PathResult | { error: string; status: number } {
      if (!byId.has(from)) return { error: `Unknown position "${from}".`, status: 404 };
      if (to !== undefined && !byId.has(to))
        return { error: `Unknown position "${to}".`, status: 404 };
      const targets = to !== undefined ? [to] : (members.get(goal!) ?? []);
      const target: PathResult['target'] =
        to !== undefined ? { kind: 'position', ...ref(to) } : { kind: 'goal', goal: goal! };
      const base = { from: ref(from), target };

      if (targets.includes(from) || (goal && familyOf(from) === goal))
        return { ...base, distance: 0, routes: [] };
      const dist = table(to ?? `goal:${goal}`, targets);
      const d = dist.get(from);
      if (d === undefined) return { ...base, distance: null, routes: [] };

      const goalSet = new Set(targets);
      // Only one or two ways at the shortest length: also offer routes up to two moves longer.
      let candidates: Edge[][] = [];
      for (let slack = 0; slack <= MAX_SLACK; slack++) {
        candidates = enumerate(from, goalSet, dist, d + slack);
        if (choose(candidates, limit).length >= limit) break;
      }
      return {
        ...base,
        distance: d,
        routes: choose(candidates, limit).map((r) => animate(from, r)),
      };
    },
  };
}

export type Paths = ReturnType<typeof createPaths>;

const ID = /^[a-z0-9-]{1,120}$/;

export function parsePathParams(search: URLSearchParams): PathParams | { error: string } {
  const from = search.get('from') ?? '';
  const to = search.get('to') ?? undefined;
  const goal = search.get('goal') ?? undefined;
  const limit = search.get('limit') === null ? undefined : Number(search.get('limit'));
  if (!ID.test(from)) return { error: 'from must be a position id.' };
  if ((to === undefined) === (goal === undefined)) return { error: 'Give either to or goal.' };
  if (to !== undefined && !ID.test(to)) return { error: 'to must be a position id.' };
  if (goal !== undefined && !(PATH_GOALS as string[]).includes(goal)) {
    return { error: `Unknown goal "${goal}". Use one of: ${PATH_GOALS.join(', ')}.` };
  }
  if (limit !== undefined && (!Number.isInteger(limit) || limit < 1 || limit > 5)) {
    return { error: 'limit must be a whole number from 1 to 5.' };
  }
  return { from, to, goal: goal as PathGoal | undefined, limit };
}
