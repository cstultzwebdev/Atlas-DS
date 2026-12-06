// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=16-568
// component=MenuItem

import figma from 'figma';

const label = figma.selectedInstance.getString('label');
const shortcut = figma.selectedInstance.getBoolean('showShortcut', {
  true: figma.selectedInstance.getString('shortcut'),
  false: undefined,
});
const disabled = figma.selectedInstance.getEnum('disabled', {
  true: true,
});
const tone = figma.selectedInstance.getEnum('tone', {
  default: undefined,
  danger: 'danger',
});

export default {
  id: 'MenuItem',
  imports: ["import { MenuItem } from './Menu';"],
  example: figma.code`<MenuItem${figma.helpers.react.renderProp(
    'shortcut',
    shortcut,
  )}${figma.helpers.react.renderProp(
    'disabled',
    disabled,
  )}${figma.helpers.react.renderProp('tone', tone)}>
      ${figma.helpers.react.renderChildren(label)}
    </MenuItem>`,
  metadata: { nestable: true },
};
