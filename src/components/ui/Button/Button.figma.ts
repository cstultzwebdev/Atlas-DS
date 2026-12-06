// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=3-77
// component=Button

import figma from 'figma';

const variant = figma.selectedInstance.getEnum('variant', {
  primary: 'primary',
  secondary: 'secondary',
  ghost: 'ghost',
  danger: 'danger',
  success: 'success',
  warning: 'warning',
  info: 'info',
});
const size = figma.selectedInstance.getEnum('size', {
  sm: 'sm',
  md: 'md',
  lg: 'lg',
});
const loading = figma.selectedInstance.getBoolean('loading');
const label = figma.selectedInstance.getString('label');

export default {
  id: 'Button',
  imports: ["import { Button } from './Button';"],
  example: figma.code`<Button${figma.helpers.react.renderProp(
    'variant',
    variant,
  )}${figma.helpers.react.renderProp(
    'size',
    size,
  )}${figma.helpers.react.renderProp('loading', loading)}>
        ${figma.helpers.react.renderChildren(label)}
      </Button>`,
  metadata: { nestable: true },
};
