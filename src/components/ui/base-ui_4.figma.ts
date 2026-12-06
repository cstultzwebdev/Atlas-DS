// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=16-488
// component=Slider

import figma from 'figma';

const label = figma.selectedInstance.getString('label');
const disabled = figma.selectedInstance.getEnum('disabled', {
  true: true,
});

export default {
  id: 'Slider',
  imports: ["import { Slider } from './Slider';"],
  example: figma.code`<Slider${figma.helpers.react.renderProp(
    'label',
    label,
  )} defaultValue={60} min={30} max={180}${figma.helpers.react.renderProp('disabled', disabled)}/>`,
  metadata: { nestable: true },
};
