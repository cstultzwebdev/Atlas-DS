import { Link } from 'react-router';

import { Badge, Card, CardDescription, CardHeader, CardTitle } from '@/components/ui';

import {
  displayName,
  FAMILY_LABELS,
  FAMILY_TONES,
  tagLabel,
  type PositionSummary,
} from './schemas';
import { StickFigure } from './StickFigure';

/** One GrappleMap position: still frame, family, name, how connected it is. Whole card is the link. */
export function PositionCard({ position }: { position: PositionSummary }) {
  const name = displayName(position.name);
  return (
    <Card interactive className="h-full overflow-hidden">
      <StickFigure
        pose={position.pose}
        markerScale={1.6}
        className="aspect-[4/3] w-full bg-surface-sunken"
      />
      <CardHeader className="pb-5">
        <div className="flex items-center justify-between gap-2">
          <Badge tone={FAMILY_TONES[position.family]}>{FAMILY_LABELS[position.family]}</Badge>
          <span className="type-caption text-fg-muted">
            {position.waysIn} in · {position.waysOut} out
          </span>
        </div>
        <CardTitle as="h2" className="mt-2">
          <Link
            to={`/explore/${position.id}`}
            className="after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-ring"
          >
            {name}
          </Link>
        </CardTitle>
        <CardDescription className="line-clamp-1">
          {position.tags.slice(0, 4).map(tagLabel).join(' · ') || 'No tags'}
        </CardDescription>
      </CardHeader>
    </Card>
  );
}
