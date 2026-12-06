import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Chat, ChatComposer, ChatLauncher } from './Chat';

describe('ChatComposer', () => {
  it('sends on Enter and clears the box', async () => {
    const onSend = vi.fn();
    render(<ChatComposer onSend={onSend} />);
    const box = screen.getByRole('textbox', { name: 'Message' });
    await userEvent.type(box, 'How do I escape side control?{Enter}');
    expect(onSend).toHaveBeenCalledWith('How do I escape side control?');
    expect(box).toHaveValue('');
  });

  it('adds a line on Shift+Enter instead of sending', async () => {
    const onSend = vi.fn();
    render(<ChatComposer onSend={onSend} />);
    await userEvent.type(screen.getByRole('textbox'), 'Line one{Shift>}{Enter}{/Shift}Line two');
    expect(onSend).not.toHaveBeenCalled();
    expect(screen.getByRole('textbox')).toHaveValue('Line one\nLine two');
  });

  it('keeps Send disabled while the message is empty', () => {
    render(<ChatComposer onSend={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();
  });
});

describe('Chat', () => {
  it('announces messages in a live log and sends suggestions', async () => {
    const onSend = vi.fn();
    render(
      <Chat
        messages={[{ id: '1', role: 'assistant', content: 'Hi! Ask me anything.' }]}
        suggestions={['Common mistakes']}
        onSend={onSend}
      />,
    );
    expect(screen.getByRole('log')).toHaveTextContent('Atlas: Hi! Ask me anything.');
    await userEvent.click(screen.getByRole('button', { name: 'Common mistakes' }));
    expect(onSend).toHaveBeenCalledWith('Common mistakes');
  });
});

describe('ChatLauncher', () => {
  it('reports its state and unread count', async () => {
    const onOpenChange = vi.fn();
    render(<ChatLauncher open={false} onOpenChange={onOpenChange} unread={2} />);
    const btn = screen.getByRole('button', { name: 'Open chat, 2 unread' });
    expect(btn).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(btn);
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });
});
