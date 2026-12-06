// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=165-2672
// component=ChatLauncher

import figma from 'figma';

const open = figma.selectedInstance.getEnum('open', {
  true: true,
  false: false,
});
const unread = figma.selectedInstance.getBoolean('showBadge', {
  true: 2,
  false: 0,
});

export default {
  id: 'ChatLauncher',
  imports: ["import { ChatLauncher } from './Chat';"],
  example: figma.code`<ChatLauncher${figma.helpers.react.renderProp(
    'open',
    open,
  )} onOpenChange={() => { }}${figma.helpers.react.renderProp(
    'unread',
    unread,
  )} aria-controls="chat"/>`,
  metadata: { nestable: true },
};
