import figma from '@figma/code-connect';

import { Badge } from './Badge';

figma.connect(
  Badge,
  'https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=3-90',
  {
    props: {
      tone: figma.enum('tone', {
        neutral: 'neutral',
        accent: 'accent',
        success: 'success',
        warning: 'warning',
        danger: 'danger',
        info: 'info',
      }),
      label: figma.string('label'),
    },
    example: ({ tone, label }) => <Badge tone={tone}>{label}</Badge>,
  },
);
