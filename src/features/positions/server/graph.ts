/**
 * The GrappleMap graph as a mover sees it: every recorded move as a directed edge (bidirectional
 * moves both ways), what kind of move it is, who makes it, and how to line its frames up with
 * where the grapplers already are. Shared by simulated rolls (roll.ts) and the path finder
 * (path.ts), so a route and a roll animate and label moves the same way.
 */
import { decodePose, JOINT_COUNT, type GrappleMapData } from './grapplemap';

export const MOVE_KINDS = [
  'takedown',
  'guard-pull',
  'sweep',
  'pass',
  'back-take',
  'escape',
  'submission-attempt',
  'tap',
  'transition',
] as const;
export type MoveKind = (typeof MOVE_KINDS)[number];

/** Grapplers are 0 and 1 for a whole sequence (player one is drawn in `primary`). */
export type Player = 0 | 1;

export interface SequenceStep {
  move: { id: string; name: string };
  kind: MoveKind;
  /**
   * Who makes the move: GrappleMap marks moves "top" or "bottom", and the top player is the one
   * whose hips are clearly higher when the move starts. Null when either is unknown.
   */
  actor: Player | null;
  from: { id: string; name: string };
  to: { id: string; name: string };
  /** Frame range in `frames` this move covers. */
  frameStart: number;
  frameEnd: number;
}

// ── geometry ─────────────────────────────────────────────────────────────────

const JOINTS = JOINT_COUNT * 2;
const MIRROR_JOINT = Array.from({ length: JOINT_COUNT }, (_, j) => (j < 20 ? j ^ 1 : j));

function swapPlayers(p: number[]) {
  const half = JOINT_COUNT * 3;
  return [...p.slice(half), ...p.slice(0, half)];
}

function mirror(p: number[]) {
  const out = new Array<number>(p.length);
  for (let pl = 0; pl < 2; pl++)
    for (let j = 0; j < JOINT_COUNT; j++) {
      const src = (pl * JOINT_COUNT + MIRROR_JOINT[j]!) * 3;
      const dst = (pl * JOINT_COUNT + j) * 3;
      out[dst] = -p[src]!;
      out[dst + 1] = p[src + 1]!;
      out[dst + 2] = p[src + 2]!;
    }
  return out;
}

/**
 * Best turn about the vertical axis + shift on the mat taking pose `f` onto pose `p`
 * (least squares over all joints), and the worst remaining joint error in mm.
 */
function fitOnMat(p: number[], f: number[]) {
  let [px, pz, fx, fz] = [0, 0, 0, 0];
  for (let i = 0; i < JOINTS; i++) {
    px += p[i * 3]!;
    pz += p[i * 3 + 2]!;
    fx += f[i * 3]!;
    fz += f[i * 3 + 2]!;
  }
  [px, pz, fx, fz] = [px / JOINTS, pz / JOINTS, fx / JOINTS, fz / JOINTS];
  let dot = 0;
  let cross = 0;
  for (let i = 0; i < JOINTS; i++) {
    const a = f[i * 3]! - fx;
    const b = f[i * 3 + 2]! - fz;
    const c = p[i * 3]! - px;
    const d = p[i * 3 + 2]! - pz;
    dot += a * c + b * d;
    cross += a * d - b * c;
  }
  const angle = Math.atan2(cross, dot);
  const [co, si] = [Math.cos(angle), Math.sin(angle)];
  const apply = (q: number[]) => {
    const o = q.slice();
    for (let i = 0; i < JOINTS; i++) {
      const a = q[i * 3]! - fx;
      const b = q[i * 3 + 2]! - fz;
      o[i * 3] = Math.round(a * co - b * si + px);
      o[i * 3 + 2] = Math.round(a * si + b * co + pz);
    }
    return o;
  };
  const g = apply(f);
  let error = 0;
  for (let i = 0; i < g.length; i++) error = Math.max(error, Math.abs(g[i]! - p[i]!));
  return { apply, error };
}

// ── classification ───────────────────────────────────────────────────────────

const has = (tags: string[], ...xs: string[]) => xs.some((x) => tags.includes(x));
const TAKEDOWN_TAGS = [
  'single_leg_takedown',
  'double_leg_takedown',
  'ankle_pick',
  'throw',
  'trip',
  'te_waza',
  'ashi_waza',
  'sutemi_waza',
  'sacrifice_throw',
  'inside_trip',
];

// ── graph ────────────────────────────────────────────────────────────────────

type Transition = GrappleMapData['transitions'][number];

export interface Edge {
  t: Transition;
  reversed: boolean;
  from: string;
  to: string;
  /** GrappleMap's "tap" moves: a submission locked in, the end of a roll. */
  tap: boolean;
}

export function createGraph(data: GrappleMapData) {
  type Pos = GrappleMapData['positions'][number];
  const byId = new Map<string, Pos>(data.positions.map((p) => [p.id, p]));
  const name = (id: string) => byId.get(id)?.name ?? '';
  const tags = (id: string) => byId.get(id)?.tags ?? [];

  const edges: Edge[] = [];
  for (const t of data.transitions) {
    const tap = t.name.trim().toLowerCase() === 'tap';
    for (const reversed of t.properties.includes('bidirectional') ? [false, true] : [false]) {
      const [from, to] = reversed ? [t.to.id, t.from.id] : [t.from.id, t.to.id];
      if (from !== to) edges.push({ t, reversed, from, to, tap });
    }
  }
  const out = new Map<string, Edge[]>();
  for (const e of edges) out.set(e.from, [...(out.get(e.from) ?? []), e]);
  const finishes = new Set(edges.filter((e) => e.tap).map((e) => e.from));

  /** Moves from every position to the nearest of `targets` (BFS backwards, tap moves excluded). */
  const into = new Map<string, string[]>();
  for (const e of edges) if (!e.tap) into.set(e.to, [...(into.get(e.to) ?? []), e.from]);
  function distancesTo(targets: Iterable<string>) {
    const dist = new Map<string, number>([...targets].map((id) => [id, 0]));
    for (let frontier = [...dist.keys()]; frontier.length;) {
      const next: string[] = [];
      for (const id of frontier)
        for (const prev of into.get(id) ?? [])
          if (!dist.has(prev)) {
            dist.set(prev, dist.get(id)! + 1);
            next.push(prev);
          }
      frontier = next;
    }
    return dist;
  }

  /** Raw frames in playing order; player 0 is GrappleMap's "top" player for this move. */
  const rawFrames = (e: Edge) => {
    const f = e.t.frames.map(decodePose);
    return e.reversed ? f.reverse() : f;
  };

  function kindOf(e: Edge): MoveKind {
    const n = e.t.name.toLowerCase();
    const fromStanding = byId.get(e.from)?.family === 'standing';
    const toStanding = byId.get(e.to)?.family === 'standing';
    if (e.tap) return 'tap';
    if (finishes.has(e.to)) return 'submission-attempt';
    if (fromStanding && !toStanding) return /pull|jump/.test(n) ? 'guard-pull' : 'takedown';
    if (has(e.t.tags, ...TAKEDOWN_TAGS)) return 'takedown';
    if (
      e.t.properties.includes('sweep') ||
      has(e.t.tags, 'sweep', 'butterfly_sweep') ||
      /sweep/.test(n)
    )
      return 'sweep';
    if (
      e.t.tags.some((t) => t.startsWith('pass')) ||
      has(e.t.tags, 'knee_slice', 'leg_drag') ||
      /\bpass/.test(n)
    )
      return 'pass';
    if (byId.get(e.to)?.family === 'back' && byId.get(e.from)?.family !== 'back')
      return 'back-take';
    if (/escape|recover/.test(n)) return 'escape';
    return 'transition';
  }

  /** The move's actor, given who is on top in the current pose. */
  const actorOf = (e: Edge, top: Player | null): Player | null => {
    if (top === null) return null;
    if (e.t.properties.includes('top')) return top;
    if (e.t.properties.includes('bottom')) return (1 - top) as Player;
    return null;
  };

  /**
   * The move's frames lined up with where the grapplers are now: tries both player assignments
   * and both mirror images, keeping the one that fits best after a turn and shift on the mat.
   */
  function alignedFrames(pose: number[], e: Edge) {
    const raw = rawFrames(e);
    let best: { error: number; frames: number[][] } | undefined;
    for (const swap of [false, true])
      for (const mir of [false, true]) {
        const fs = raw.map((f) => {
          const s = swap ? swapPlayers(f) : f;
          return mir ? mirror(s) : s;
        });
        const fit = fitOnMat(pose, fs[0]!);
        if (!best || fit.error < best.error) best = { error: fit.error, frames: fs.map(fit.apply) };
      }
    return best!.frames;
  }

  return {
    byId,
    name,
    tags,
    edges,
    out,
    finishes,
    distancesTo,
    kindOf,
    actorOf,
    alignedFrames,
    startPose: (id: string) => decodePose(byId.get(id)!.pose),
  };
}

export type Graph = ReturnType<typeof createGraph>;
