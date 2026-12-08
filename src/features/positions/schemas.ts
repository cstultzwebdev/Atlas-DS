import { z } from 'zod';

import { FAMILIES, POSE_LENGTH } from './server/grapplemap';

/**
 * Positions from GrappleMap (public domain, no-gi). Zod schemas are the source of the TS types;
 * the server module (./server/grapplemap.ts) produces these shapes.
 */
export const FamilySchema = z.enum(FAMILIES);
export type Family = z.infer<typeof FamilySchema>;

export const FAMILY_LABELS: Record<Family, string> = {
  standing: 'Standing',
  guard: 'Guard',
  pins: 'Pins',
  back: 'Back',
  legs: 'Leg locks',
  submissions: 'Submissions',
  other: 'Other',
};

/** Badge tones per family. */
export const FAMILY_TONES = {
  standing: 'info',
  guard: 'accent',
  pins: 'success',
  back: 'warning',
  legs: 'danger',
  submissions: 'danger',
  other: 'neutral',
} as const satisfies Record<Family, string>;

/** 2 players × 23 joints × [x, y, z], integer millimetres, y up. */
export const PoseSchema = z.array(z.number()).length(POSE_LENGTH);
export type Pose = z.infer<typeof PoseSchema>;

export const PositionSummarySchema = z.object({
  id: z.string(),
  name: z.string(),
  family: FamilySchema,
  tags: z.array(z.string()),
  pose: PoseSchema,
  waysIn: z.number().int().nonnegative(),
  waysOut: z.number().int().nonnegative(),
});
export type PositionSummary = z.infer<typeof PositionSummarySchema>;

export const PositionListSchema = z.object({
  items: z.array(PositionSummarySchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
  facets: z.record(FamilySchema, z.number().int().nonnegative()),
});
export type PositionList = z.infer<typeof PositionListSchema>;

const PositionRefSchema = z.object({ id: z.string(), name: z.string() });

export const TransitionSchema = z.object({
  id: z.string(),
  name: z.string(),
  tags: z.array(z.string()),
  refs: z.array(z.string()),
  role: z.enum(['top', 'bottom']).nullable(),
  actor: z.union([z.literal(0), z.literal(1)]).nullable(),
  reversed: z.boolean(),
  from: PositionRefSchema,
  to: PositionRefSchema,
  frames: z.array(PoseSchema).min(2),
});
export type Transition = z.infer<typeof TransitionSchema>;

export const PositionDetailSchema = PositionSummarySchema.extend({
  named: z.boolean(),
  movesOut: z.array(TransitionSchema),
  movesIn: z.array(TransitionSchema),
  source: z.object({
    name: z.string(),
    url: z.url(),
    license: z.string(),
    credit: z.string(),
  }),
});
export type PositionDetail = z.infer<typeof PositionDetailSchema>;

export interface PositionFilters {
  q?: string;
  family?: Family;
  page?: number;
}

/** GrappleMap names are lower-case shorthand ("side ctrl w/ crossface"): capitalise for display. */
export function displayName(name: string, fallback = 'Transitional position'): string {
  const n = name.trim();
  if (!n || /^\.+$/.test(n)) return fallback;
  return n.charAt(0).toUpperCase() + n.slice(1);
}

/**
 * A move's display name. GrappleMap leaves many short connecting moves unnamed ("..."): they're
 * the in-between steps of a bigger technique, so they read as "Transition".
 */
export const moveName = (name: string) => displayName(name, 'Transition');

/**
 * Colours for a move: whoever makes it is drawn in `primary`, the grappler it is done to in
 * `fg-muted`. Undefined (the default colours) when nobody is making a move.
 */
export function actorTones(actor: 0 | 1 | null | undefined): [string, string] | undefined {
  if (actor === 0) return ['text-primary', 'text-fg-muted'];
  if (actor === 1) return ['text-fg-muted', 'text-primary'];
  return undefined;
}

/** "top_kneeling" → "top kneeling". */
export const tagLabel = (tag: string) => tag.replaceAll('_', ' ');
