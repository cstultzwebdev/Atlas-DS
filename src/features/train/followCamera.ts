/**
 * A camera that follows a roll around the mat. Per recorded frame it eases towards the side-on
 * view of the two grapplers (cameraFor), and it may look from either side (angle + π), whichever
 * is closer, so the picture never spins half a turn when the grapplers swap sides. Pure.
 */
import {
  cameraFor,
  fitViewBox,
  MARKER_ROOM,
  project,
  type Camera,
} from '@/features/positions/pose';

const TURN_EASE = 0.25;
const MOVE_EASE = 0.5;

export function followCameras(frames: readonly (readonly number[])[]): Camera[] {
  const cams: Camera[] = [];
  for (const f of frames) {
    const target = cameraFor(f);
    const prev = cams.at(-1);
    if (!prev) {
      cams.push(target);
      continue;
    }
    // Nearest equivalent angle (mod π), so the camera turns the short way.
    let a = target.angle;
    while (a - prev.angle > Math.PI / 2) a -= Math.PI;
    while (a - prev.angle < -Math.PI / 2) a += Math.PI;
    cams.push({
      angle: prev.angle + (a - prev.angle) * TURN_EASE,
      cx: prev.cx + (target.cx - prev.cx) * MOVE_EASE,
      cz: prev.cz + (target.cz - prev.cz) * MOVE_EASE,
    });
  }
  return cams;
}

/** Camera at fractional frame time t. */
export function cameraAt(cams: readonly Camera[], t: number): Camera {
  const last = cams.length - 1;
  const c = Math.min(Math.max(t, 0), last);
  const i = Math.min(Math.floor(c), Math.max(last - 1, 0));
  const f = c - i;
  const a = cams[i]!;
  const b = cams[i + 1] ?? a;
  return {
    angle: a.angle + (b.angle - a.angle) * f,
    cx: a.cx + (b.cx - a.cx) * f,
    cz: a.cz + (b.cz - a.cz) * f,
  };
}

type Box = [number, number, number, number];
const MIN_WIDTH = 2.6;
const ZOOM_EASE = 0.3;

/**
 * Framing per recorded frame: fits the grapplers (standing needs a taller frame than a scramble
 * on the mat), never tighter than MIN_WIDTH metres, eased so the zoom breathes rather than jumps.
 */
export function followViewBoxes(
  frames: readonly (readonly number[])[],
  cams: readonly Camera[],
  aspect = 4 / 3,
): Box[] {
  const boxes: Box[] = [];
  for (let i = 0; i < frames.length; i++) {
    let [x, y, w, h] = fitViewBox([project(frames[i]!, cams[i]!)], aspect, 0.2, MARKER_ROOM);
    if (w < MIN_WIDTH) {
      const cx = x + w / 2;
      const cy = y + h / 2;
      [w, h] = [MIN_WIDTH, MIN_WIDTH / aspect];
      [x, y] = [cx - w / 2, cy - h / 2];
    }
    const prev = boxes.at(-1);
    boxes.push(
      prev ? (prev.map((v, k) => v + ([x, y, w, h][k]! - v) * ZOOM_EASE) as Box) : [x, y, w, h],
    );
  }
  return boxes;
}

export function viewBoxAt(boxes: readonly Box[], t: number): Box {
  const last = boxes.length - 1;
  const c = Math.min(Math.max(t, 0), last);
  const i = Math.min(Math.floor(c), Math.max(last - 1, 0));
  const a = boxes[i]!;
  const b = boxes[i + 1] ?? a;
  return a.map((v, k) => v + (b[k]! - v) * (c - i)) as Box;
}
