import figma from '@figma/code-connect';

import { Select } from './Select';

figma.connect(
  Select,
  'https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=10-181',
  {
    props: {
      label: figma.string('label'),
      hideLabel: figma.boolean('showLabel', { true: undefined, false: true }),
      // Figma: hint text + error=false|true + disabled=false|true (same names as the React props).
      hint: figma.enum('error', { false: figma.string('hint') }),
      error: figma.enum('error', { true: figma.string('hint') }),
      disabled: figma.enum('disabled', { true: true }),
    },
    example: ({ label, hideLabel, hint, error, disabled }) => (
      <Select
        label={label}
        hideLabel={hideLabel}
        items={[{ value: 'foundations', label: 'Foundations' }]}
        hint={hint}
        error={error}
        disabled={disabled}
      />
    ),
  },
);
