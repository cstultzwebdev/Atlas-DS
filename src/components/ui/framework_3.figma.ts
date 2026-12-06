// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=86-1415
// component=ProgressCircle

import figma from 'figma';

const size = figma.selectedInstance.getEnum('size', {
  sm: 'sm',
  md: 'md',
  lg: 'lg',
});

export default {
  id: 'ProgressCircle',
  imports: ["import { ProgressCircle } from './ProgressCircle';"],
  example: figma.code`<ProgressCircle${figma.helpers.react.renderProp(
    'size',
    size,
  )} value={72} label="Weekly goal"/>`,
  metadata: { nestable: true },
};
