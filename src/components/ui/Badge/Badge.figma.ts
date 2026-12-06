// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=3-90
// component=Badge

import figma from 'figma';

const tone = figma.selectedInstance.getEnum('tone', {
  neutral: 'neutral',
  accent: 'accent',
  success: 'success',
  warning: 'warning',
  danger: 'danger',
  info: 'info',
});
const label = figma.selectedInstance.getString('label');

export default {
  id: 'Badge',
  imports: ["import { Badge } from './Badge';"],
  example: figma.code`<Badge${figma.helpers.react.renderProp(
    'tone',
    tone,
  )}>${figma.helpers.react.renderChildren(label)}</Badge>`,
  metadata: { nestable: true },
};
