/**
 * Turns GrappleMap poses (3D joints) into 2D drawing data for <StickFigure>. Pure, no DOM.
 *
 * Camera: centred between the two players' cores and turned so the line between them runs
 * across the screen, then tilted 25° down so floor positions read. Coordinates are metres.
 */
import { JOINT_COUNT } from './server/grapplemap';

// Joint indices (GrappleMap order).
const J = {
  lToe: 0,
  rToe: 1,
  lHeel: 2,
  rHeel: 3,
  lAnkle: 4,
  rAnkle: 5,
  lKnee: 6,
  rKnee: 7,
  lHip: 8,
  rHip: 9,
  lShoulder: 10,
  rShoulder: 11,
  lElbow: 12,
  rElbow: 13,
  lWrist: 14,
  rWrist: 15,
  lHand: 16,
  rHand: 17,
  lFingers: 18,
  rFingers: 19,
  core: 20,
  neck: 21,
  head: 22,
} as const;

/** Visible limbs and their radius in metres, from GrappleMap's own renderer (src/gm.js). */
const SEGMENTS: [number, number, number][] = [
  [J.lToe, J.lHeel, 0.025],
  [J.lToe, J.lAnkle, 0.025],
  [J.lHeel, J.lAnkle, 0.025],
  [J.lAnkle, J.lKnee, 0.055],
  [J.lKnee, J.lHip, 0.085],
  [J.lHip, J.core, 0.1],
  [J.core, J.lShoulder, 0.075],
  [J.lShoulder, J.lElbow, 0.06],
  [J.lElbow, J.lWrist, 0.03],
  [J.lWrist, J.lHand, 0.02],
  [J.lHand, J.lFingers, 0.02],
  [J.rToe, J.rHeel, 0.025],
  [J.rToe, J.rAnkle, 0.025],
  [J.rHeel, J.rAnkle, 0.025],
  [J.rAnkle, J.rKnee, 0.055],
  [J.rKnee, J.rHip, 0.085],
  [J.rHip, J.core, 0.1],
  [J.core, J.rShoulder, 0.075],
  [J.rShoulder, J.rElbow, 0.06],
  [J.rElbow, J.rWrist, 0.03],
  [J.rWrist, J.rHand, 0.02],
  [J.rHand, J.rFingers, 0.02],
  [J.lShoulder, J.neck, 0.065],
  [J.rShoulder, J.neck, 0.065],
  [J.neck, J.head, 0.05],
];
const HEAD_RADIUS = 0.11;
const PITCH = (25 * Math.PI) / 180;

export type Vec3 = [number, number, number];

export interface Camera {
  cx: number;
  cz: number;
  /** Turn about the vertical axis, radians. */
  angle: number;
}

export interface Limb {
  player: 0 | 1;
  /** The two joints (GrappleMap indices) this limb joins. */
  joints: [number, number];
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width: number;
  /** Behind the player's own core, drawn a little fainter. */
  far: boolean;
  depth: number;
}

export interface Head {
  player: 0 | 1;
  cx: number;
  cy: number;
  r: number;
  depth: number;
}

export interface Drawing {
  limbs: Limb[];
  heads: Head[];
}

export function joint(pose: readonly number[], player: 0 | 1, j: number): Vec3 {
  const i = (player * JOINT_COUNT + j) * 3;
  return [pose[i]! / 1000, pose[i + 1]! / 1000, pose[i + 2]! / 1000];
}

/** Camera that looks at both players side-on. */
export function cameraFor(pose: readonly number[]): Camera {
  const a = joint(pose, 0, J.core);
  const b = joint(pose, 1, J.core);
  return {
    cx: (a[0] + b[0]) / 2,
    cz: (a[2] + b[2]) / 2,
    angle: Math.atan2(b[2] - a[2], b[0] - a[0]),
  };
}

/** World → screen (x right, y down) plus depth (bigger is farther from the viewer). */
function toScreen([x, y, z]: Vec3, cam: Camera): [number, number, number] {
  const dx = x - cam.cx;
  const dz = z - cam.cz;
  const c = Math.cos(cam.angle);
  const s = Math.sin(cam.angle);
  const rx = dx * c + dz * s; // along the players' line
  const rz = -dx * s + dz * c; // towards the viewer
  return [
    rx,
    -(y * Math.cos(PITCH)) + rz * Math.sin(PITCH),
    -(rz * Math.cos(PITCH) + y * Math.sin(PITCH)),
  ];
}

export function project(pose: readonly number[], cam: Camera = cameraFor(pose)): Drawing {
  const limbs: Limb[] = [];
  const heads: Head[] = [];
  for (const player of [0, 1] as const) {
    const pts = Array.from({ length: JOINT_COUNT }, (_, j) =>
      toScreen(joint(pose, player, j), cam),
    );
    const coreDepth = pts[J.core]![2];
    for (const [a, b, radius] of SEGMENTS) {
      const [x1, y1, d1] = pts[a]!;
      const [x2, y2, d2] = pts[b]!;
      const depth = (d1 + d2) / 2;
      // GrappleMap draws limbs at full radius as 3D tubes; flat lines read better a bit thinner.
      limbs.push({
        player,
        joints: [a, b],
        x1,
        y1,
        x2,
        y2,
        width: Math.max(radius * 1.5, 0.035),
        far: depth > coreDepth + 0.05,
        depth,
      });
    }
    const [cx, cy, depth] = pts[J.head]!;
    heads.push({ player, cx, cy, r: HEAD_RADIUS, depth });
  }
  // Painter's order: far things first.
  limbs.sort((p, q) => q.depth - p.depth);
  return { limbs, heads };
}

/**
 * viewBox [x, y, w, h] around one or more drawings, padded, at least `aspect` wide.
 * `markerRoom` keeps that much space (a fraction of the box's width) above the highest head, for
 * the A / B markers StickFigure floats there.
 */
export function fitViewBox(
  drawings: Drawing[],
  aspect = 4 / 3,
  pad = 0.12,
  markerRoom = 0,
): [number, number, number, number] {
  let [minX, minY, maxX, maxY] = [Infinity, Infinity, -Infinity, -Infinity];
  let headTop = Infinity;
  const grow = (x: number, y: number, r: number) => {
    minX = Math.min(minX, x - r);
    minY = Math.min(minY, y - r);
    maxX = Math.max(maxX, x + r);
    maxY = Math.max(maxY, y + r);
  };
  for (const d of drawings) {
    for (const l of d.limbs) {
      grow(l.x1, l.y1, l.width / 2);
      grow(l.x2, l.y2, l.width / 2);
    }
    for (const h of d.heads) {
      grow(h.cx, h.cy, h.r);
      headTop = Math.min(headTop, h.cy - h.r);
    }
  }
  if (!Number.isFinite(minX)) return [-1, -1, 2, 1.5];
  let w = maxX - minX + pad * 2;
  let h = maxY - minY + pad * 2;
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  if (w / h < aspect) w = h * aspect;
  else h = w / aspect;
  let y = cy - h / 2;
  // Room for markers: grow upwards (keeping the bottom edge) until the highest one fits.
  for (let i = 0; i < 3 && markerRoom > 0; i++) {
    const top = headTop - markerRoom * w - pad / 4;
    if (top >= y) break;
    h += y - top;
    y = top;
    w = Math.max(w, h * aspect);
  }
  return [cx - w / 2, y, w, h];
}

/** Pose at time t (in frames, fractional) by linear interpolation between recorded frames. */
export function poseAt(frames: readonly (readonly number[])[], t: number): number[] {
  const last = frames.length - 1;
  const clamped = Math.min(Math.max(t, 0), last);
  const i = Math.min(Math.floor(clamped), last - 1);
  const f = clamped - i;
  const a = frames[i]!;
  const b = frames[i + 1] ?? a;
  return a.map((v, k) => v + (b[k]! - v) * f);
}

/**
 * Who's who: the labels floated above each grappler's head in every drawing, so a person can be
 * followed while colours follow the action. Player one is "A" (Train calls them "Player A").
 */
export const PLAYER_MARKERS = ['A', 'B'] as const;

/** Marker radius as a fraction of the frame's width, and how far its top sits above the head. */
export const MARKER_RADIUS = 0.022;
export const MARKER_ROOM = MARKER_RADIUS * 2.5;
