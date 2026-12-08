import type { ComponentType, SVGProps } from 'react';
import { Link } from 'react-router';

import {
  Badge,
  buttonVariants,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui';
import { CircleHelpIcon, CompassIcon, NetworkIcon, TimerIcon } from '@/components/ui/icons';
import { storybookUrl } from '@/lib/env';

const MODULES: {
  to: string;
  title: string;
  body: string;
  tag: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
}[] = [
  {
    to: '/explore',
    title: 'Explore',
    body: '601 no-gi positions from GrappleMap, served by a real API. Search, family filters, pagination, every loading and error state.',
    tag: 'Reference',
    Icon: CompassIcon,
  },
  {
    to: '/explore/distance-closed-guard',
    title: 'Map',
    body: 'Every position links to the moves in and out of it, and each move plays as a stick-figure animation.',
    tag: 'Explorer',
    Icon: NetworkIcon,
  },
  {
    to: '/quiz',
    title: 'Quiz',
    body: 'Questions generated from the position graph: name the position, pick the moves from here, guess where a move ends.',
    tag: 'Practice',
    Icon: CircleHelpIcon,
  },
  {
    to: '/train',
    title: 'Train',
    body: 'Simulated no-gi rolls: plausible sequences generated from the position graph, played as one continuous animation.',
    tag: 'Simulator',
    Icon: TimerIcon,
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col gap-14">
      <section className="flex max-w-3xl flex-col gap-5">
        <Badge tone="accent" className="self-start">
          Design system · v0.1
        </Badge>
        <h1 className="type-display-lg text-balance">
          An interactive atlas for learning anything with a shape.
        </h1>
        <p className="type-body-lg text-pretty text-fg-muted">
          Reference, explorer, quiz and trainer — built on a token-driven design system that flows
          from Figma variables to Tailwind v4 to React components documented in Storybook.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link to="/explore" className={buttonVariants({ size: 'lg' })}>
            Start exploring
          </Link>
          <Link to="/case-study" className={buttonVariants({ size: 'lg', variant: 'secondary' })}>
            Read the case study
          </Link>
          <a href={storybookUrl} className={buttonVariants({ size: 'lg', variant: 'ghost' })}>
            View the design system
          </a>
        </div>
      </section>

      <section aria-labelledby="modules-heading" className="flex flex-col gap-5">
        <h2 id="modules-heading" className="type-heading-lg">
          Modules
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2">
          {MODULES.map(({ Icon, ...m }) => (
            <li key={m.title}>
              <Card interactive className="h-full">
                <CardHeader className="pb-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex size-10 items-center justify-center rounded-lg bg-accent-subtle text-accent-subtle-fg">
                      <Icon className="size-5" />
                    </span>
                    <Badge>{m.tag}</Badge>
                  </div>
                  <CardTitle className="mt-2">
                    <Link to={m.to} className="after:absolute after:inset-0">
                      {m.title}
                    </Link>
                  </CardTitle>
                  <CardDescription>{m.body}</CardDescription>
                </CardHeader>
              </Card>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
