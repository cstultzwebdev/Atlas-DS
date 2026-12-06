// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=165-2575
// component=ChatMessage

import figma from 'figma';

const role = figma.selectedInstance.getEnum('role', {
  assistant: 'assistant',
  user: 'user',
});
const status = figma.selectedInstance.getEnum('status', {
  sent: 'sent',
  error: 'error',
});
const text = figma.selectedInstance.getString('text');
const time = figma.selectedInstance.getBoolean('showMeta', {
  true: figma.selectedInstance.getString('meta'),
  false: undefined,
});

export default {
  id: 'ChatMessage',
  imports: ["import { ChatMessage } from './Chat';"],
  example: figma.code`<ChatMessage${figma.helpers.react.renderProp(
    'role',
    role,
  )}${figma.helpers.react.renderProp(
    'status',
    status,
  )}${figma.helpers.react.renderProp('time', time)} onRetry={() => { }}>
      ${figma.helpers.react.renderChildren(text)}
    </ChatMessage>`,
  metadata: { nestable: true },
};
