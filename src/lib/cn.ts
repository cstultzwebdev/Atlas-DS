import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Teach tailwind-merge about our custom `type-*` text-style utilities so
// `cn('type-body-md', 'type-label')` resolves to the last one instead of keeping both.
const twMerge = extendTailwindMerge<'type-style'>({
  extend: {
    classGroups: {
      'type-style': [{ type: [(v: string) => v.length > 0] }],
    },
  },
});

/** Merge class names; later Tailwind classes win over earlier conflicting ones. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
