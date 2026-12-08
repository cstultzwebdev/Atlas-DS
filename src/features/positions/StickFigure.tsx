import { useMemo } from 'react';

import { cn } from '@/lib/cn';

import {
  cameraFor,
  fitViewBox,
  MARKER_RADIUS,
  MARKER_ROOM,
  PLAYER_MARKERS,
  project,
  type Camera,
  type Drawing,
} from './pose';

const PLAYER_CLASS = ['text-primary', 'text-fg-muted'] as const;
const MAT_RADIUS = 1.4;
const MAT_SQUASH = Math.sin((25 * Math.PI) / 180);

export interface StickFigureProps {
  /** A GrappleMap pose (2 players × 23 joints × xyz, mm). */
  pose: readonly number[];
  /** Accessible name. Omit when a visible title already describes it (the SVG is then hidden). */
  label?: string;
  /** Fix the camera and frame, e.g. to keep them steady through an animation. */
  camera?: Camera;
  viewBox?: [number, number, number, number];
  /** Text-colour classes per player, replacing the default `primary` / `fg-muted`. */
  tones?: readonly [string, string];
  /** Joints (GrappleMap indices) of one player to draw in `className` (default `text-danger`). */
  highlight?: { player: 0 | 1; joints: readonly number[]; className?: string };
  /**
   * A short label floated above each grappler's head ("A" / "B" by default), so a person can be
   * followed while colours follow the action. Sized to the frame, so it stays put at any zoom.
   * `null` hides them.
   */
  markers?: readonly [string, string] | null;
  /** Marker size relative to the frame; raise it for small thumbnails so the letters stay legible. */
  markerScale?: number;
  className?: string;
}

const HEAD = 22;

/**
 * Where the A / B markers go: above each head, unless the heads are close enough that a marker
 * would sit on the other grappler's head or on the other marker. Then both go side by side above
 * the higher head, each on its own grappler's side, so a marker never labels the wrong person.
 */
function markerSpots(heads: Drawing['heads'], r: number) {
  const spots = heads.map((h) => ({ player: h.player, x: h.cx, y: h.cy - h.r - r * 1.5, r }));
  if (spots.length !== 2) return spots;
  const [a, b] = spots as [(typeof spots)[number], (typeof spots)[number]];
  const hit = (s: typeof a, other: Drawing['heads'][number]) =>
    Math.hypot(s.x - other.cx, s.y - other.cy) < r * 1.8 + other.r;
  const other = (s: typeof a) => heads.find((h) => h.player !== s.player)!;
  if (Math.hypot(a.x - b.x, a.y - b.y) >= r * 2.2 && !hit(a, other(a)) && !hit(b, other(b)))
    return spots;
  const y = Math.min(a.y, b.y, ...heads.map((h) => h.cy - h.r - r * 1.5));
  const mid = (a.x + b.x) / 2;
  const side = a.x <= b.x ? -1 : 1; // a stays on its own side of b
  return [
    { ...a, x: mid + side * r * 1.2, y },
    { ...b, x: mid - side * r * 1.2, y },
  ];
}

/**
 * Two GrappleMap stick figures, drawn as SVG with token colours: player one in `primary`,
 * player two in `fg-muted`, on a faint mat. Follows light/dark mode and the Theme Studio.
 */
export function StickFigure({
  pose,
  label,
  camera,
  viewBox,
  tones = PLAYER_CLASS,
  highlight,
  markers = PLAYER_MARKERS,
  markerScale = 1,
  className,
}: StickFigureProps) {
  const drawing: Drawing = useMemo(() => project(pose, camera ?? cameraFor(pose)), [pose, camera]);
  const box =
    viewBox ?? fitViewBox([drawing], 4 / 3, 0.12, markers ? MARKER_ROOM * markerScale : 0);
  const lit = (player: 0 | 1, joints: readonly number[]) =>
    !!highlight && highlight.player === player && joints.every((j) => highlight.joints.includes(j));
  const tone = (player: 0 | 1, joints: readonly number[]) =>
    lit(player, joints) ? (highlight!.className ?? 'text-danger') : tones[player];
  // Limbs and heads in one painter's order, so a head behind the other player stays behind.
  // Highlighted parts go last, so a submitted arm or neck is never hidden under a body.
  const parts = useMemo(() => {
    const all = [
      ...drawing.limbs.map((l) => ({ kind: 'limb' as const, ...l })),
      ...drawing.heads.map((h) => ({ kind: 'head' as const, joints: [HEAD], ...h })),
    ].sort((a, b) => b.depth - a.depth);
    if (!highlight) return all;
    const isLit = (p: (typeof all)[number]) =>
      highlight.player === p.player && p.joints.every((j) => highlight.joints.includes(j));
    return [...all.filter((p) => !isLit(p)), ...all.filter(isLit)];
  }, [drawing, highlight]);

  return (
    <svg
      viewBox={box.join(' ')}
      className={cn('block', className)}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      <ellipse
        cx={0}
        cy={0}
        rx={MAT_RADIUS}
        ry={MAT_RADIUS * MAT_SQUASH}
        className="fill-surface-sunken stroke-border"
        strokeWidth={0.01}
      />
      {/*
        Colours ease when the person making the move changes. Keys are per body part, not per
        draw position: the painter's order changes every frame, and index keys made an element
        swap between grappler A's and B's limbs, so the colour transition flashed.
      */}
      <g strokeLinecap="round" className="[&>*]:transition-colors [&>*]:duration-300">
        {parts.map((part) =>
          part.kind === 'limb' ? (
            <line
              key={`${part.player}-${part.joints.join('-')}`}
              x1={part.x1}
              y1={part.y1}
              x2={part.x2}
              y2={part.y2}
              strokeWidth={part.width}
              stroke="currentColor"
              opacity={part.far && !lit(part.player, part.joints) ? 0.7 : 1}
              className={tone(part.player, part.joints)}
            />
          ) : (
            <circle
              key={`${part.player}-head`}
              cx={part.cx}
              cy={part.cy}
              r={part.r}
              fill="currentColor"
              className={tone(part.player, part.joints)}
            />
          ),
        )}
      </g>
      {markers &&
        markerSpots(drawing.heads, box[2] * MARKER_RADIUS * markerScale).map(
          ({ player, x, y, r }) => (
            <g key={player} aria-hidden="true">
              <circle
                cx={x}
                cy={y}
                r={r}
                strokeWidth={r * 0.12}
                className="fill-surface-raised stroke-border-strong"
              />
              <text
                x={x}
                y={y}
                fontSize={r * 1.15}
                textAnchor="middle"
                dominantBaseline="central"
                className="fill-fg font-sans font-semibold"
              >
                {markers[player]}
              </text>
            </g>
          ),
        )}
    </svg>
  );
}
