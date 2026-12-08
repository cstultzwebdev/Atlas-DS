#!/usr/bin/env node
/**
 * GrappleMap → Atlas positions graph.
 *
 *   data/grapplemap/GrappleMap.txt   (public domain, github.com/Eelis/GrappleMap)
 *        │
 *        ├─► src/features/positions/server/grapplemap.generated.json   the whole graph, served by
 *        │     /api/positions (netlify/functions/positions.ts) and by the MSW mock in dev
 *        └─► src/features/positions/server/grapplemap.sample.json      a small connected slice for
 *              stories and unit tests
 *
 * The source is a list of sequences. A sequence with one frame is a named position; a sequence
 * with more frames is a transition whose first and last frames are positions. As in GrappleMap's
 * own loader (src/graph.cpp, src/positions.cpp), an end frame is the same position as a named one
 * when it matches after turning about the vertical axis, moving across the floor, mirroring, or
 * swapping the two players. End frames that match no named position become unnamed positions.
 *
 * Usage:  node scripts/build-grapplemap.mjs           write output
 *         node scripts/build-grapplemap.mjs --check   fail if the output is stale (CI)
 *
 * Zero dependencies, like build-tokens.mjs.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = path.join(root, 'data/grapplemap/GrappleMap.txt');
const OUT_DIR = path.join(root, 'src/features/positions/server');
const OUT = path.join(OUT_DIR, 'grapplemap.generated.json');
const SAMPLE = path.join(OUT_DIR, 'grapplemap.sample.json');
const CHECK = process.argv.includes('--check');

// ── decoding (persistence.cpp) ─────────────────────────────────────────────────

const JOINTS = 23; // per player: toes, heels, ankles, knees, hips, shoulders, elbows, wrists, hands, fingers, core, neck, head
const HEAD = 22;
const COORDS = JOINTS * 2 * 3; // two players, x y z
const DIGITS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const digit = (c) => {
  const d = DIGITS.indexOf(c);
  if (d < 0) throw new Error(`Not a base-62 digit: ${c}`);
  return d;
};

/** Four indented lines → 138 numbers in integer millimetres (the source precision). */
function decodeFrame(s) {
  if (s.length !== COORDS * 2)
    throw new Error(`Frame has ${s.length} digits, expected ${COORDS * 2}`);
  const out = new Array(COORDS);
  for (let i = 0; i < COORDS; i++) {
    const v = digit(s[i * 2]) * 62 + digit(s[i * 2 + 1]); // 0–3843 mm
    out[i] = i % 3 === 1 ? v : v - 2000; // x and z are stored +2 m
  }
  return out;
}

function readSequences(text) {
  const seqs = [];
  let desc = [];
  let current = null;
  const lines = text.split('\n');
  for (let i = 0; i < lines.length;) {
    const line = lines[i];
    if (line.startsWith(' ')) {
      if (!current) {
        current = { desc, frames: [], encoded: [] };
        seqs.push(current);
        desc = [];
      }
      const encoded = lines
        .slice(i, i + 4)
        .map((l) => l.trim())
        .join('');
      current.frames.push(decodeFrame(encoded));
      current.encoded.push(encoded);
      i += 4;
    } else {
      if (line !== '' || current) current = null;
      if (line !== '') desc.push(line);
      i += 1;
    }
  }
  return seqs;
}

/** name, tags, ref, properties… from a sequence's description lines. */
function meta(desc) {
  const [first = '', ...rest] = desc;
  const field = (key) =>
    rest
      .filter((l) => l.startsWith(`${key}:`))
      .map((l) => l.slice(key.length + 1).trim())
      .filter(Boolean);
  const words = (key) => field(key).flatMap((l) => l.split(/\s+/));
  return {
    lines: first
      .split('\\n')
      .map((s) => s.trim())
      .filter(Boolean),
    tags: words('tags'),
    properties: words('properties'),
    refs: field('ref'),
  };
}

// ── position matching (positions.cpp) ──────────────────────────────────────────

const at = (p, player, joint) => {
  const i = (player * JOINTS + joint) * 3;
  return [p[i] / 1000, p[i + 1] / 1000, p[i + 2] / 1000];
};
/** Rotate about y so that atan2(x, z) grows by `a` (GrappleMap's angle() convention). */
const rot = ([x, y, z], a) => [
  x * Math.cos(a) + z * Math.sin(a),
  y,
  z * Math.cos(a) - x * Math.sin(a),
];

// Left/right joint pairs, swapped when a position is mirrored.
const PAIRS = [
  [0, 1],
  [2, 3],
  [4, 5],
  [6, 7],
  [8, 9],
  [10, 11],
  [12, 13],
  [14, 15],
  [16, 17],
  [18, 19],
];
const MIRROR_INDEX = Array.from({ length: JOINTS }, (_, j) => {
  const pair = PAIRS.find((p) => p.includes(j));
  return pair ? (pair[0] === j ? pair[1] : pair[0]) : j;
});

function mirror(p) {
  const out = new Array(COORDS);
  for (let pl = 0; pl < 2; pl++)
    for (let j = 0; j < JOINTS; j++) {
      const src = (pl * JOINTS + MIRROR_INDEX[j]) * 3;
      const dst = (pl * JOINTS + j) * 3;
      out[dst] = -p[src];
      out[dst + 1] = p[src + 1];
      out[dst + 2] = p[src + 2];
    }
  return out;
}

function swapPlayers(p) {
  const half = JOINTS * 3;
  return [...p.slice(half), ...p.slice(0, half)];
}

/** True when b is a rotated + translated copy of a (heads drive the fit, every joint must agree). */
function sameWithoutMirrorOrSwap(a, b) {
  const [a0, a1, b0, b1] = [at(a, 0, HEAD), at(a, 1, HEAD), at(b, 0, HEAD), at(b, 1, HEAD)];
  const angle = Math.atan2(b1[0] - b0[0], b1[2] - b0[2]) - Math.atan2(a1[0] - a0[0], a1[2] - a0[2]);
  const r0 = rot(a0, angle);
  const off = [b0[0] - r0[0], b0[1] - r0[1], b0[2] - r0[2]];
  for (let pl = 0; pl < 2; pl++)
    for (let j = 0; j < JOINTS; j++) {
      const v = rot(at(a, pl, j), angle);
      const w = at(b, pl, j);
      const d =
        (v[0] + off[0] - w[0]) ** 2 + (v[1] + off[1] - w[1]) ** 2 + (v[2] + off[2] - w[2]) ** 2;
      if (d > 0.0016) return false; // basicallySame: within 4 cm per joint
    }
  return true;
}

const headGap = (p) => {
  const [h0, h1] = [at(p, 0, HEAD), at(p, 1, HEAD)];
  return (h0[0] - h1[0]) ** 2 + (h0[1] - h1[1]) ** 2 + (h0[2] - h1[2]) ** 2;
};

/**
 * How frame b lines up with position a, or null. `swap`: b's players are the other way round;
 * `mirror`: b is a's left/right mirror image. Applying swap then mirror to b gives a, up to a turn
 * and a shift, which the renderer normalises anyway.
 */
function isReoriented(a, b) {
  if (Math.abs(headGap(a) - headGap(b)) > 0.05) return null;
  for (const swap of [false, true]) {
    const c = swap ? swapPlayers(b) : b;
    if (sameWithoutMirrorOrSwap(a, c)) return { swap, mirror: false };
    if (sameWithoutMirrorOrSwap(a, mirror(c))) return { swap, mirror: true };
  }
  return null;
}

// ── families (for the Explore filter) ─────────────────────────────────────────

/** First match wins, so a guard position with an armbar set up files under Submissions. */
const FAMILIES = [
  ['legs', ['ashi', '50_50', 'slx', 'heel_hook', 'knee_bar', 'toehold', 'leg_ride', 'grapevine']],
  [
    'submissions',
    [
      'arm_choke',
      'arm_triangle',
      'armbar',
      'darce',
      'guillotine',
      'kimura',
      'monoplata',
      'omoplata',
      'rear_naked_choke',
      'triangle',
      'neck_crank',
      'shoulder_lock',
      'twister',
      'cradle',
    ],
  ],
  [
    'back',
    [
      'back',
      'seatbelt',
      'turtle',
      'crab_ride',
      'all_fours',
      'truck',
      'lower_back_control',
      'crucifix',
    ],
  ],
  [
    'pins',
    [
      'side_control',
      'side_ctrl',
      'mount',
      'north_south',
      'knee_on_belly',
      'three_quarter_mount',
      's_mount',
      'judo_side',
      'twister_side',
      'shoulder_pin',
      'hip_pin',
      'headlock',
    ],
  ],
  [
    'guard',
    [
      'full_guard',
      'closed_guard',
      'half_guard',
      'butterfly',
      'quarter_guard',
      'deep_half',
      'x_guard',
      'z_guard',
      'rubber_guard',
      'lockdown',
      'spider_guard',
      'spiderweb',
      'inverted_guard',
      'reverse_butterfly',
      'reverse_half',
      'three_quarter_guard',
      'knee_shield',
      'engaged_butterfly',
      'octopus',
      'dogfight',
      'bottom_seated',
      'bottom_supine',
      'bottom_inverted',
      'combat_base',
      'passing',
      'pass',
      'leg_drag',
      'knee_slice',
      'stacked',
    ],
  ],
  [
    'standing',
    [
      'standing',
      'collar_tie',
      'single_leg_takedown',
      'double_leg_takedown',
      'body_lock',
      'sprawl',
      'ankle_pick',
      'duck_under',
      'footsies',
      'irish_collar',
      'funk',
      'whizzer',
    ],
  ],
];
const familyOf = (tags) =>
  FAMILIES.find(([, t]) => t.some((x) => tags.includes(x)))?.[0] ?? 'other';

// ── graph ─────────────────────────────────────────────────────────────────────

const slug = (s) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

function uniqueId(base, taken) {
  let id = base || 'position';
  for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;
  taken.add(id);
  return id;
}

function build(text) {
  const seqs = readSequences(text);
  const ids = new Set();
  const positions = [];

  for (const s of seqs.filter((s) => s.frames.length === 1)) {
    const m = meta(s.desc);
    const name = m.lines.join(' ');
    positions.push({
      id: uniqueId(slug(name), ids),
      name,
      family: familyOf(m.tags),
      tags: m.tags,
      pose: s.frames[0],
      encoded: s.encoded[0],
      named: true,
    });
  }

  let unnamed = 0;
  const findOrAdd = (frame, encoded) => {
    for (const p of positions) {
      const align = isReoriented(p.pose, frame);
      if (align) return { id: p.id, ...align };
    }
    unnamed += 1;
    const id = uniqueId(`unnamed-${unnamed}`, ids);
    positions.push({ id, name: '', family: 'other', tags: [], pose: frame, encoded, named: false });
    return { id, swap: false, mirror: false };
  };

  const tids = new Set();
  const transitions = seqs
    .filter((s) => s.frames.length > 1)
    .map((s) => {
      const m = meta(s.desc);
      const name = m.lines.join(' ');
      return {
        id: uniqueId(slug(name) || 'transition', tids),
        name,
        tags: m.tags,
        refs: m.refs,
        // "top"/"bottom": whose move it is. "bidirectional": also works played backwards.
        properties: m.properties,
        from: findOrAdd(s.frames[0], s.encoded[0]),
        to: findOrAdd(s.frames.at(-1), s.encoded.at(-1)),
        frames: s.encoded,
      };
    });

  return { positions, transitions };
}

// ── output ────────────────────────────────────────────────────────────────────

const text = (await readFile(SOURCE, 'utf8')).replace(/\r\n/g, '\n');
const graph = build(text);

/**
 * Compact on disk: frames stay in GrappleMap's own base-62 text (2 characters per coordinate),
 * the server decodes them per request. Endpoints carry how the transition's frames line up with
 * the position (`swap`, `mirror`), so an animation starts with each player where the still shows.
 */
function serialize({ positions, transitions }) {
  return JSON.stringify({
    source: {
      name: 'GrappleMap',
      url: 'https://github.com/Eelis/GrappleMap',
      license: 'Public domain',
      credit: 'Positions and transitions from GrappleMap by Eelis van der Weegen and contributors.',
    },
    positions: positions.map(({ id, name, family, tags, encoded, named }) => ({
      id,
      name,
      family,
      tags,
      named,
      pose: encoded,
    })),
    transitions: transitions.map((t) => ({
      id: t.id,
      name: t.name,
      tags: t.tags,
      refs: t.refs,
      properties: t.properties,
      from: t.from,
      to: t.to,
      frames: t.frames,
    })),
  });
}

/** A small connected slice: the best-connected position, its neighbours, and the moves between them. */
function sample(graph, size = 8) {
  const degree = new Map();
  for (const t of graph.transitions)
    for (const end of [t.from.id, t.to.id]) degree.set(end, (degree.get(end) ?? 0) + 1);
  const named = graph.positions.filter((p) => p.named);
  const hub = [...named].sort((a, b) => (degree.get(b.id) ?? 0) - (degree.get(a.id) ?? 0))[0];
  const keep = new Set([hub.id]);
  for (const t of graph.transitions) {
    if (keep.size >= size) break;
    const other = t.from.id === hub.id ? t.to.id : t.to.id === hub.id ? t.from.id : null;
    if (other && named.some((p) => p.id === other)) keep.add(other);
  }
  return {
    positions: graph.positions.filter((p) => keep.has(p.id)),
    transitions: graph.transitions.filter((t) => keep.has(t.from.id) && keep.has(t.to.id)),
  };
}

const outputs = [
  [OUT, serialize(graph)],
  [SAMPLE, serialize(sample(graph))],
];

const named = graph.positions.filter((p) => p.named).length;
const summary = `${named} named positions, ${graph.positions.length - named} unnamed, ${graph.transitions.length} transitions`;

if (CHECK) {
  for (const [file, json] of outputs) {
    const current = await readFile(file, 'utf8').catch(() => '');
    if (current !== json + '\n') {
      console.error(`✖ ${path.relative(root, file)} is stale. Run: npm run grapplemap`);
      process.exit(1);
    }
  }
  console.log(`✔ GrappleMap up to date (${summary}).`);
} else {
  await mkdir(OUT_DIR, { recursive: true });
  for (const [file, json] of outputs) await writeFile(file, json + '\n');
  console.log(
    `✔ GrappleMap: ${summary} → ${path.relative(root, OUT)} (${(outputs[0][1].length / 1024 / 1024).toFixed(1)} MB)`,
  );
}
