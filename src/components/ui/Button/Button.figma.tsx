import figma from '@figma/code-connect';

import { Button } from './Button';

/**
 * Code Connect: Figma Dev Mode shows this real snippet when someone inspects the Button.
 * Figma props are named exactly like the cva props. `state` (default/hover) is handoff-only
 * (hover is CSS), so it isn't mapped.
 */
figma.connect(
  Button,
  'https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=3-77',
  {
    props: {
      variant: figma.enum('variant', {
        primary: 'primary',
        secondary: 'secondary',
        ghost: 'ghost',
        danger: 'danger',
        success: 'success',
        warning: 'warning',
        info: 'info',
      }),
      size: figma.enum('size', { sm: 'sm', md: 'md', lg: 'lg' }),
      loading: figma.boolean('loading'),
      label: figma.string('label'),
    },
    example: ({ variant, size, loading, label }) => (
      <Button variant={variant} size={size} loading={loading}>
        {label}
      </Button>
    ),
  },
);

/** The Figma IconButton set maps to <Button size="icon">. */
figma.connect(
  Button,
  'https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=9-194',
  {
    props: {
      variant: figma.enum('variant', {
        primary: 'primary',
        secondary: 'secondary',
        ghost: 'ghost',
        danger: 'danger',
        success: 'success',
        warning: 'warning',
        info: 'info',
      }),
    },
    example: ({ variant }) => (
      <Button variant={variant} size="icon" aria-label="Describe the action">
        <svg aria-hidden="true" className="size-5" />
      </Button>
    ),
  },
);
