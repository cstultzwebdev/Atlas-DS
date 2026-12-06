import { z } from 'zod';

/**
 * "Entry" is the generic Atlas record: a chord, a position, a technique, a star…
 * Rename and extend when you pick a concept. Keep the Zod schema as the source of the TS type.
 */
export const CategorySchema = z.enum(['foundations', 'intermediate', 'advanced']);
export type Category = z.infer<typeof CategorySchema>;

export const EntrySchema = z.object({
  id: z.string(),
  title: z.string(),
  summary: z.string(),
  category: CategorySchema,
  tags: z.array(z.string()),
  /** Ids of related entries — the "map" edges (chord → key, position → transition…). */
  related: z.array(z.string()).default([]),
  updatedAt: z.iso.datetime(),
});
export type Entry = z.infer<typeof EntrySchema>;

export const EntryListSchema = z.object({
  items: z.array(EntrySchema),
  total: z.number().int().nonnegative(),
});
export type EntryList = z.infer<typeof EntryListSchema>;

export interface EntryFilters {
  q?: string;
  category?: Category;
}
