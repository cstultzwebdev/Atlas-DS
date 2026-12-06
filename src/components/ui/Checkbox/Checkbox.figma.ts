// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=10-240
// component=Checkbox

import figma from 'figma';

const label = figma.selectedInstance.getString('label');
const hideLabel = figma.selectedInstance.getBoolean('showLabel', {
  true: undefined,
  false: true,
});
const checked = figma.selectedInstance.getEnum('checked', {
  true: true,
});
const indeterminate = figma.selectedInstance.getEnum('indeterminate', {
  true: true,
});
const disabled = figma.selectedInstance.getEnum('disabled', {
  true: true,
});

export default {
  id: 'Checkbox',
  imports: ["import { Checkbox } from './Checkbox';"],
  example: figma.code`<Checkbox${figma.helpers.react.renderProp(
    'label',
    label,
  )}${figma.helpers.react.renderProp('hideLabel', hideLabel)}${figma.helpers.react.renderProp(
    'defaultChecked',
    checked,
  )}${figma.helpers.react.renderProp(
    'indeterminate',
    indeterminate,
  )}${figma.helpers.react.renderProp('disabled', disabled)}/>`,
  metadata: { nestable: true },
};
