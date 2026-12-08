import { z } from 'zod';

import { FamilySchema, PoseSchema } from '@/features/positions/schemas';
import { PATH_GOALS } from '@/features/positions/server/path';
import { MOVE_KINDS, ROLL_STYLES } from '@/features/positions/server/roll';

/** A simulated roll from /api/roll (shapes: positions/server/roll.ts). */
export const RollStyleSchema = z.enum(ROLL_STYLES);
export type RollStyle = z.infer<typeof RollStyleSchema>;

export const ROLL_STYLE_LABELS: Record<RollStyle, string> = {
  balanced: 'Balanced',
  hunt: 'Hunt the finish',
  flow: 'Flow roll',
};

export const MoveKindSchema = z.enum(MOVE_KINDS);
export type MoveKind = z.infer<typeof MoveKindSchema>;

/** Badge label + tone per kind; plain transitions get no badge. */
export const MOVE_KIND_BADGES: Partial<
  Record<
    MoveKind,
    { label: string; tone: 'info' | 'accent' | 'success' | 'warning' | 'danger' | 'neutral' }
  >
> = {
  takedown: { label: 'Takedown', tone: 'info' },
  'guard-pull': { label: 'Guard pull', tone: 'neutral' },
  sweep: { label: 'Sweep', tone: 'accent' },
  pass: { label: 'Pass', tone: 'success' },
  'back-take': { label: 'Back take', tone: 'warning' },
  escape: { label: 'Escape', tone: 'neutral' },
  'submission-attempt': { label: 'Submission', tone: 'danger' },
  tap: { label: 'Tap', tone: 'danger' },
};

const PlayerSchema = z.union([z.literal(0), z.literal(1)]);
const RefSchema = z.object({ id: z.string(), name: z.string() });

export const RollStepSchema = z.object({
  move: RefSchema,
  kind: MoveKindSchema,
  actor: PlayerSchema.nullable(),
  from: RefSchema,
  to: RefSchema,
  frameStart: z.number().int().nonnegative(),
  frameEnd: z.number().int().nonnegative(),
});
export type RollStep = z.infer<typeof RollStepSchema>;

const TapResultSchema = z.object({
  kind: z.literal('tap'),
  winner: PlayerSchema.nullable(),
  submission: RefSchema,
  target: z
    .object({
      player: PlayerSchema,
      part: z.enum(['neck', 'left-arm', 'right-arm', 'left-leg', 'right-leg']),
      joints: z.array(z.number().int().min(0).max(22)),
    })
    .nullable(),
});

export const RollSchema = z.object({
  id: z.string(),
  seed: z.number().int(),
  style: RollStyleSchema,
  frames: z.array(PoseSchema).min(2),
  steps: z.array(RollStepSchema).min(1),
  result: z.discriminatedUnion('kind', [TapResultSchema, z.object({ kind: z.literal('time') })]),
});
export type Roll = z.infer<typeof RollSchema>;

export interface RollFilters {
  seed: number;
  style?: RollStyle;
  moves?: number;
}

export const PLAYER_NAMES = ['Player A', 'Player B'] as const;

export const BODY_PART_LABELS = {
  neck: 'neck',
  'left-arm': 'left arm',
  'right-arm': 'right arm',
  'left-leg': 'left leg',
  'right-leg': 'right leg',
} as const;

// ── path finder ──────────────────────────────────────────────────────────────

/** Families you can aim for in the path finder (shapes: positions/server/path.ts). */
export const PathGoalSchema = z.enum(PATH_GOALS);
export type PathGoal = z.infer<typeof PathGoalSchema>;

export const PATH_GOAL_LABELS: Record<PathGoal, string> = {
  standing: 'Back to the feet',
  guard: 'Any guard',
  pins: 'Any pin (mount, side control…)',
  back: 'Any back control',
  legs: 'Any leg entanglement',
  submissions: 'Any submission',
};

export const PlaceSchema = z.object({ id: z.string(), name: z.string(), family: FamilySchema });
export type Place = z.infer<typeof PlaceSchema>;

export const RouteSchema = z.object({
  id: z.string(),
  moves: z.number().int().positive(),
  end: RefSchema,
  frames: z.array(PoseSchema).min(2),
  steps: z.array(RollStepSchema).min(1),
});
export type Route = z.infer<typeof RouteSchema>;

export const PathResultSchema = z.object({
  from: RefSchema,
  target: z.discriminatedUnion('kind', [
    z.object({ kind: z.literal('position'), id: z.string(), name: z.string() }),
    z.object({ kind: z.literal('goal'), goal: PathGoalSchema }),
  ]),
  distance: z.number().int().nonnegative().nullable(),
  routes: z.array(RouteSchema),
});
export type PathResult = z.infer<typeof PathResultSchema>;

/** Where a path ends: a position id, or a whole family. */
export type PathTarget = { to: string } | { goal: PathGoal };

/**
 * Anything the player can play: a roll, or a route from the path finder. A route "arrives"
 * instead of ending in a tap or on time.
 */
export interface Sequence {
  id: string;
  frames: Roll['frames'];
  steps: RollStep[];
  result: Roll['result'] | { kind: 'arrived'; position: { id: string; name: string } };
}
