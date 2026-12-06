// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=9-340
// component=StateMessage

import figma from 'figma';

const tone = figma.selectedInstance.getEnum('tone', {
  neutral: 'neutral',
  danger: 'danger',
});
const title = figma.selectedInstance.getString('title');
const description = figma.selectedInstance.getString('description');
const action = figma.selectedInstance.getBoolean('showAction', {
  true: figma.helpers.react.jsxElement('<Button size="sm">Action</Button>'),
  false: undefined,
});

export default {
  id: 'StateMessage',
  imports: ["import { StateMessage } from './StateMessage';"],
  example: figma.code`<StateMessage${figma.helpers.react.renderProp(
    'tone',
    tone,
  )}${figma.helpers.react.renderProp('title', title)}${figma.helpers.react.renderProp(
    'description',
    description,
  )}${figma.helpers.react.renderProp('action', action)}/>`,
  metadata: { nestable: true },
};
