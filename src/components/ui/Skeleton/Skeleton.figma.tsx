import figma from '@figma/code-connect';

import { Skeleton } from './Skeleton';

figma.connect(
  Skeleton,
  'https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=9-305',
  {
    props: {
      className: figma.enum('shape', {
        text: 'h-4 w-60',
        block: 'h-24 w-60',
        circle: 'size-10 rounded-full',
      }),
    },
    example: ({ className }) => <Skeleton className={className} />,
  },
);
