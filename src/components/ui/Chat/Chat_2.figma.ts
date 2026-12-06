// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=165-2661
// component=ChatComposer

import figma from 'figma';

const placeholder = figma.selectedInstance.getString('placeholder');
const disabled = figma.selectedInstance.getEnum('disabled', {
  true: true,
});
const onAttach = figma.selectedInstance.getBoolean('showAttach', {
  true: figma.helpers.react.function('() => {}'),
  false: undefined,
});

export default {
  id: 'ChatComposer',
  imports: ["import { ChatComposer } from './Chat';"],
  example: figma.code`<ChatComposer${figma.helpers.react.renderProp(
    'placeholder',
    placeholder,
  )}${figma.helpers.react.renderProp('disabled', disabled)}${figma.helpers.react.renderProp(
    'onAttach',
    onAttach,
  )} onSend={(text) => text}/>`,
  metadata: { nestable: true },
};
