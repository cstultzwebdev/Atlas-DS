import { z } from 'zod';

import { PoseSchema, type Family } from '@/features/positions/schemas';
import { QUIZ_KINDS } from '@/features/positions/server/quiz';

/** Questions generated from GrappleMap by /api/quiz/question (shapes: server/quiz.ts). */
export const QuizKindSchema = z.enum(QUIZ_KINDS);
export type QuizKind = z.infer<typeof QuizKindSchema>;

export const QUIZ_KIND_LABELS: Record<QuizKind, string> = {
  'name-position': 'Name it',
  'moves-from': 'Moves from',
  'where-next': 'Where next',
  'which-move': 'Which move',
};

const AnimationSchema = z.object({
  label: z.string(),
  frames: z.array(PoseSchema).min(2),
  actor: z.union([z.literal(0), z.literal(1)]).nullable(),
});

export const QuizQuestionSchema = z.object({
  id: z.string(),
  kind: QuizKindSchema,
  prompt: z.string(),
  figures: z.array(z.object({ label: z.string(), pose: PoseSchema })).max(2),
  animation: AnimationSchema.nullable(),
  options: z
    .array(z.object({ id: z.string(), label: z.string(), pose: PoseSchema.optional() }))
    .min(2),
  answers: z.array(z.string()).min(1),
  multiple: z.boolean(),
  reveal: AnimationSchema.nullable(),
  learnMore: z.object({ id: z.string(), name: z.string() }),
});
export type QuizQuestion = z.infer<typeof QuizQuestionSchema>;

export interface QuestionFilters {
  kind?: QuizKind;
  family?: Family;
  seed: number;
}
