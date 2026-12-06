import type { Meta, StoryObj } from '@storybook/react-vite';
import { useId, useRef, useState } from 'react';

import {
  Chat,
  ChatComposer,
  ChatLauncher,
  ChatMessage,
  ChatTyping,
  type ChatMessageData,
} from './Chat';

const now = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

const seed: ChatMessageData[] = [
  {
    id: '1',
    role: 'assistant',
    time: '10:14 AM',
    content:
      'Hi Chris! I’m your Atlas coach. Ask me about a position, a technique or what to drill next.',
  },
  { id: '2', role: 'user', time: '10:16 AM', content: 'How do I escape side control?' },
  {
    id: '3',
    role: 'assistant',
    time: '10:16 AM',
    content:
      'Frame first: forearm across their neck, other hand on the hip. Then shrimp away and bring your knee in to recover guard.',
  },
];

/** Canned replies stand in for the real model call (wire it through /api/proxy so keys stay server-side). */
const reply = (q: string) =>
  /mistake/i.test(q)
    ? 'The big one: pushing with straight arms. Keep your elbows tight and frame with bone, not muscle.'
    : /drill/i.test(q)
      ? 'Try 3 rounds of 2 minutes: partner holds side control, you frame, shrimp and recover guard. Switch every round.'
      : 'Good question. Start with the position you end up in most, then pick one escape and one sweep from it.';

function useFakeChat(initial: ChatMessageData[]) {
  const [messages, setMessages] = useState(initial);
  const [typing, setTyping] = useState(false);
  const n = useRef(initial.length);
  const send = (text: string) => {
    setMessages((m) => [
      ...m,
      { id: String(++n.current), role: 'user', content: text, time: now() },
    ]);
    setTyping(true);
    window.setTimeout(() => {
      setTyping(false);
      setMessages((m) => [
        ...m,
        { id: String(++n.current), role: 'assistant', content: reply(text), time: now() },
      ]);
    }, 1200);
  };
  return { messages, typing, send };
}

const meta = {
  title: 'UI/Chat',
  component: Chat,
  args: {
    messages: seed,
    onSend: () => {},
    suggestions: ['Show me the drill', 'Common mistakes', 'What’s next?'],
  },
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/YGMTl0dvcjLKzUhjeJDdhf/Atlas-Design-System?node-id=165-2673',
    },
  },
} satisfies Meta<typeof Chat>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Conversation: Story = {
  render: (args) => {
    const chat = useFakeChat(args.messages);
    return (
      <Chat
        {...args}
        messages={chat.messages}
        typing={chat.typing}
        onSend={chat.send}
        onClose={() => {}}
      />
    );
  },
};

export const Typing: Story = { args: { typing: true } };

export const SendFailed: Story = {
  args: {
    messages: [
      ...seed,
      {
        id: '4',
        role: 'user',
        content: 'What about from mount?',
        time: '10:18 AM',
        status: 'error',
      },
    ],
    onRetry: () => {},
  },
};

export const Launcher: Story = {
  parameters: { layout: 'fullscreen' },
  render: (args) => {
    const [open, setOpen] = useState(false);
    const id = useId();
    const chat = useFakeChat(args.messages);
    return (
      <div className="relative h-[44rem] bg-bg">
        {open && (
          <Chat
            {...args}
            id={id}
            className="fixed right-6 bottom-24 z-40"
            messages={chat.messages}
            typing={chat.typing}
            onSend={chat.send}
            onClose={() => setOpen(false)}
          />
        )}
        <ChatLauncher open={open} onOpenChange={setOpen} unread={open ? 0 : 2} aria-controls={id} />
      </div>
    );
  },
};

export const Parts: Story = {
  render: () => (
    <div className="flex w-96 flex-col gap-4">
      <ChatMessage time="10:16 AM">Frame first, then shrimp.</ChatMessage>
      <ChatMessage role="user" time="10:16 AM">
        How do I escape side control?
      </ChatMessage>
      <ChatMessage status="error" time="10:17 AM" onRetry={() => {}}>
        Something went wrong.
      </ChatMessage>
      <ChatMessage role="user" status="error" time="10:18 AM" onRetry={() => {}}>
        What about from mount?
      </ChatMessage>
      <ChatTyping />
      <ChatComposer onSend={() => {}} onAttach={() => {}} />
      <ChatComposer onSend={() => {}} disabled />
    </div>
  ),
};
