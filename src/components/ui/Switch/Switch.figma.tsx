import figma from '@figma/code-connect';

import { Switch } from './Switch';

figma.connect(
  Switch,
  'https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=10-257',
  {
    props: {
      label: figma.string('label'),
      hideLabel: figma.boolean('showLabel', { true: undefined, false: true }),
      checked: figma.enum('checked', { true: true }),
      disabled: figma.enum('disabled', { true: true }),
    },
    example: ({ label, hideLabel, checked, disabled }) => (
      <Switch label={label} hideLabel={hideLabel} defaultChecked={checked} disabled={disabled} />
    ),
  },
);
