// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=10-131
// component=Input

import figma from 'figma';

const label = figma.selectedInstance.getString('label');
const hideLabel = figma.selectedInstance.getBoolean('showLabel', {
  true: undefined,
  false: true,
});
const placeholder = figma.selectedInstance.getString('placeholder');
const hint = figma.selectedInstance.getEnum('error', {
  false: figma.selectedInstance.getString('hint'),
});
const error = figma.selectedInstance.getEnum('error', {
  true: figma.selectedInstance.getString('hint'),
});
const disabled = figma.selectedInstance.getEnum('disabled', {
  true: true,
});

export default {
  id: 'Input',
  imports: ["import { Input } from './Input';"],
  example: figma.code`<Input${figma.helpers.react.renderProp(
    'label',
    label,
  )}${figma.helpers.react.renderProp('hideLabel', hideLabel)}${figma.helpers.react.renderProp(
    'placeholder',
    placeholder,
  )}${figma.helpers.react.renderProp('hint', hint)}${figma.helpers.react.renderProp(
    'error',
    error,
  )}${figma.helpers.react.renderProp('disabled', disabled)}/>`,
  metadata: { nestable: true },
};
