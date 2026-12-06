// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=11-281
// component=Progress

import figma from 'figma';

const label = figma.selectedInstance.getString('label');
const size = figma.selectedInstance.getEnum('size', {
  sm: 'sm',
  md: 'md',
});
const hideLabel = figma.selectedInstance.getBoolean('showLabel', {
  true: undefined,
  false: true,
});

export default {
  id: 'Progress',
  imports: ["import { Progress } from './Progress';"],
  example: figma.code`<Progress${figma.helpers.react.renderProp(
    'label',
    label,
  )}${figma.helpers.react.renderProp(
    'size',
    size,
  )}${figma.helpers.react.renderProp('hideLabel', hideLabel)} value={60}/>`,
  metadata: { nestable: true },
};
