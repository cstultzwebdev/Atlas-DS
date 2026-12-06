import { Link } from 'react-router';

import { Badge, Card, CardDescription, CardHeader, CardTitle } from '@/components/ui';

import type { Category, Entry } from './schemas';

const categoryTone = {
  foundations: 'success',
  intermediate: 'info',
  advanced: 'accent',
} as const satisfies Record<Category, string>;

export function EntryCard({ entry }: { entry: Entry }) {
  return (
    <Card interactive className="h-full">
      <CardHeader className="pb-5">
        <div className="flex items-center justify-between gap-2">
          <Badge tone={categoryTone[entry.category]} className="capitalize">
            {entry.category}
          </Badge>
          <span className="type-caption text-fg-subtle">{entry.tags.length} tags</span>
        </div>
        <CardTitle as="h2" className="mt-2">
          <Link
            to={`/explore/${entry.id}`}
            className="after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-ring"
          >
            {entry.title}
          </Link>
        </CardTitle>
        <CardDescription className="line-clamp-2">{entry.summary}</CardDescription>
      </CardHeader>
    </Card>
  );
}
