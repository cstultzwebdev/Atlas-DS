// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=9-194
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

export default {
  id: 'Button',
  imports: ["import { Button } from './Button';"],
  example: figma.code`<Button${figma.helpers.react.renderProp(
    'variant',
    variant,
  )} size="icon" aria-label="Describe the action">
        <svg aria-hidden="true" className="size-5"/>
      </Button>`,
  metadata: { nestable: true },
};
