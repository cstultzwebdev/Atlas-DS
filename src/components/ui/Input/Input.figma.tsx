import figma from '@figma/code-connect';

import { Input } from './Input';

figma.connect(
  Input,
  'https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=10-131',
  {
    props: {
      label: figma.string('label'),
      hideLabel: figma.boolean('showLabel', { true: undefined, false: true }),
      placeholder: figma.string('placeholder'),
      // Figma: hint text + error=false|true + disabled=false|true (same names as the React props).
      hint: figma.enum('error', { false: figma.string('hint') }),
      error: figma.enum('error', { true: figma.string('hint') }),
      disabled: figma.enum('disabled', { true: true }),
    },
    example: ({ label, hideLabel, placeholder, hint, error, disabled }) => (
      <Input
        label={label}
        hideLabel={hideLabel}
        placeholder={placeholder}
        hint={hint}
        error={error}
        disabled={disabled}
      />
    ),
  },
);
