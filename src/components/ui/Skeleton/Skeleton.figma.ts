// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=9-305
// component=Skeleton

import figma from 'figma';

const className = figma.selectedInstance.getEnum('shape', {
  text: 'h-4 w-60',
  block: 'h-24 w-60',
  circle: 'size-10 rounded-full',
});

export default {
  id: 'Skeleton',
  imports: ["import { Skeleton } from './Skeleton';"],
  example: figma.code`<Skeleton${figma.helpers.react.renderProp('className', className)}/>`,
  metadata: { nestable: true },
};
