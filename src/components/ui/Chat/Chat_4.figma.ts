// url=https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=165-2673
// component=Chat

import figma from 'figma';

export default {
  id: 'Chat',
  imports: ["import { Chat } from './Chat';"],
  example: figma.code`<Chat id="chat" messages={[
        { id: '1', role: 'assistant', content: 'Hi! Ask me about a position, a technique or what to drill next.' },
        { id: '2', role: 'user', content: 'How do I escape side control?' },
    ]} suggestions={['Show me the drill', 'Common mistakes', 'What’s next?']} onSend={(text) => text} onClose={() => { }}/>`,
};
