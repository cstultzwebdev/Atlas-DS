import figma from '@figma/code-connect';

import { Chat, ChatComposer, ChatLauncher, ChatMessage, ChatTyping } from './Chat';

const FILE = 'https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=';

figma.connect(ChatMessage, `${FILE}165-2575`, {
  props: {
    role: figma.enum('role', { assistant: 'assistant', user: 'user' }),
    status: figma.enum('status', { sent: 'sent', error: 'error' }),
    text: figma.string('text'),
    time: figma.boolean('showMeta', { true: figma.string('meta'), false: undefined }),
  },
  example: ({ role, status, text, time }) => (
    <ChatMessage role={role} status={status} time={time} onRetry={() => {}}>
      {text}
    </ChatMessage>
  ),
});

figma.connect(ChatTyping, `${FILE}165-2576`, { example: () => <ChatTyping /> });

figma.connect(ChatComposer, `${FILE}165-2661`, {
  props: {
    placeholder: figma.string('placeholder'),
    disabled: figma.enum('disabled', { true: true }),
    onAttach: figma.boolean('showAttach', { true: () => {}, false: undefined }),
  },
  example: ({ placeholder, disabled, onAttach }) => (
    <ChatComposer placeholder={placeholder} disabled={disabled} onAttach={onAttach} onSend={(text) => text} />
  ),
});

figma.connect(ChatLauncher, `${FILE}165-2672`, {
  props: {
    open: figma.enum('open', { true: true, false: false }),
    unread: figma.boolean('showBadge', { true: 2, false: 0 }),
  },
  example: ({ open, unread }) => <ChatLauncher open={open} onOpenChange={() => {}} unread={unread} aria-controls="chat" />,
});

figma.connect(Chat, `${FILE}165-2673`, {
  example: () => (
    <Chat
      id="chat"
      messages={[
        { id: '1', role: 'assistant', content: 'Hi! Ask me about a position, a technique or what to drill next.' },
        { id: '2', role: 'user', content: 'How do I escape side control?' },
      ]}
      suggestions={['Show me the drill', 'Common mistakes', 'What’s next?']}
      onSend={(text) => text}
      onClose={() => {}}
    />
  ),
});
