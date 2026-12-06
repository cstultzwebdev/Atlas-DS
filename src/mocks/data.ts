import type { Entry } from '@/features/entries/schemas';

/**
 * Neutral seed data. Swap for your concept (chords, positions, techniques…) —
 * the UI only depends on the Entry schema.
 */
export const entries: Entry[] = [
  {
    id: 'orientation',
    title: 'Orientation',
    summary: 'The starting point of the atlas: how entries connect and how to read the map.',
    category: 'foundations',
    tags: ['start-here', 'overview'],
    related: ['core-shapes', 'first-sequence'],
    updatedAt: '2026-11-01T10:00:00.000Z',
  },
  {
    id: 'core-shapes',
    title: 'Core shapes',
    summary: 'The handful of building blocks everything else is made from. Learn these first.',
    category: 'foundations',
    tags: ['fundamentals', 'memorize'],
    related: ['orientation', 'variations'],
    updatedAt: '2026-11-02T10:00:00.000Z',
  },
  {
    id: 'first-sequence',
    title: 'First sequence',
    summary: 'Chain three core shapes together into your first complete sequence.',
    category: 'foundations',
    tags: ['sequence', 'practice'],
    related: ['core-shapes', 'transitions'],
    updatedAt: '2026-11-03T10:00:00.000Z',
  },
  {
    id: 'variations',
    title: 'Variations',
    summary: 'Small changes to the core shapes that open up new options and connections.',
    category: 'intermediate',
    tags: ['variation', 'options'],
    related: ['core-shapes', 'transitions'],
    updatedAt: '2026-11-04T10:00:00.000Z',
  },
  {
    id: 'transitions',
    title: 'Transitions',
    summary: 'Moving smoothly from one shape to another — where most of the learning happens.',
    category: 'intermediate',
    tags: ['flow', 'sequence'],
    related: ['variations', 'timing'],
    updatedAt: '2026-11-05T10:00:00.000Z',
  },
  {
    id: 'timing',
    title: 'Timing',
    summary: 'When to move matters as much as how. Drills for rhythm and reaction.',
    category: 'intermediate',
    tags: ['drill', 'rhythm'],
    related: ['transitions', 'combinations'],
    updatedAt: '2026-11-06T10:00:00.000Z',
  },
  {
    id: 'combinations',
    title: 'Combinations',
    summary: 'Linking transitions into longer chains that set up each other.',
    category: 'advanced',
    tags: ['chains', 'strategy'],
    related: ['timing', 'improvisation'],
    updatedAt: '2026-11-07T10:00:00.000Z',
  },
  {
    id: 'improvisation',
    title: 'Improvisation',
    summary: 'Using the whole map freely — reading the situation and choosing on the fly.',
    category: 'advanced',
    tags: ['creativity', 'mastery'],
    related: ['combinations', 'orientation'],
    updatedAt: '2026-11-08T10:00:00.000Z',
  },
];
