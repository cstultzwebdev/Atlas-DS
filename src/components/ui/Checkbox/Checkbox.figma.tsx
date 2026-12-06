import figma from '@figma/code-connect';

import { Checkbox } from './Checkbox';

figma.connect(
  Checkbox,
  'https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=10-240',
  {
    props: {
      label: figma.string('label'),
      hideLabel: figma.boolean('showLabel', { true: undefined, false: true }),
      checked: figma.enum('checked', { true: true }),
      indeterminate: figma.enum('indeterminate', { true: true }),
      disabled: figma.enum('disabled', { true: true }),
    },
    example: ({ label, hideLabel, checked, indeterminate, disabled }) => (
      <Checkbox
        label={label}
        hideLabel={hideLabel}
        defaultChecked={checked}
        indeterminate={indeterminate}
        disabled={disabled}
      />
    ),
  },
);
