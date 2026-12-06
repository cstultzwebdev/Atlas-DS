import figma from '@figma/code-connect';

import { Spinner } from './Spinner';

figma.connect(
  Spinner,
  'https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=9-301',
  {
    props: { size: figma.enum('size', { sm: 'sm', md: 'md', lg: 'lg' }) },
    example: ({ size }) => <Spinner size={size} label="Loading" />,
  },
);
