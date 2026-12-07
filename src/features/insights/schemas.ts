import { z } from 'zod';

/** One bar. `percent` is 0–100; `count` / `of` give the raw numbers behind it when known. */
export const SubmissionShareSchema = z.object({
  label: z.string(),
  percent: z.number().min(0).max(100),
  count: z.number().int().nonnegative().optional(),
  /** Denominator for `count` ("21 of 47"). */
  of: z.number().int().positive().optional(),
});

/** One dataset = one chart. */
export const SubmissionDatasetSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  /** What each bar is ("Submission", "Year"), used as the table's first column header. */
  labelName: z.string(),
  /** What the percentage measures, used as the table's value column header. */
  valueLabel: z.string(),
  /** Keep the given order (years, or "Other" last) instead of ranking by value. */
  ordered: z.boolean().default(false),
  /** Human-readable citation shown under the chart. */
  source: z.string(),
  sourceUrl: z.url().optional(),
  items: z.array(SubmissionShareSchema).min(1),
});
export type SubmissionDataset = z.infer<typeof SubmissionDatasetSchema>;

export const SubmissionStatsSchema = z.object({ datasets: z.array(SubmissionDatasetSchema) });
export type SubmissionStats = z.infer<typeof SubmissionStatsSchema>;

export const HistoryTagSchema = z.enum(['Origins', 'Growth', 'Competition', 'Rules']);

export const HistoryEventSchema = z.object({
  id: z.string(),
  /** Display date: "1925", "Nov 1993". */
  date: z.string(),
  /** Machine date for <time dateTime>: "1925", "1993-11-12". */
  dateTime: z.string(),
  title: z.string(),
  description: z.string(),
  tag: HistoryTagSchema,
});
export type HistoryEvent = z.infer<typeof HistoryEventSchema>;

export const HistorySchema = z.object({
  events: z.array(HistoryEventSchema),
  sources: z.array(z.object({ title: z.string(), url: z.url() })),
});
export type History = z.infer<typeof HistorySchema>;
