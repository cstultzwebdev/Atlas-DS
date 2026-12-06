import { cva } from 'class-variance-authority';
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';

import { cn } from '@/lib/cn';

import { Button } from '../Button';
import { Chip } from '../Chip';
import {
  AlertTriangleIcon,
  MessageCircleIcon,
  PaperclipIcon,
  SendIcon,
  SparklesIcon,
  XIcon,
} from '../icons';

/* ──────────────────────────────── Avatar ──────────────────────────────── */

export function ChatBotAvatar({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-fg',
        className,
      )}
    >
      <SparklesIcon className="size-4" />
    </span>
  );
}

/* ──────────────────────────────── Message ─────────────────────────────── */

export type ChatRole = 'assistant' | 'user';
export type ChatMessageStatus = 'sent' | 'error';

export const chatBubbleVariants = cva(
  'max-w-[80%] px-3 py-2 type-body-sm break-words whitespace-pre-wrap',
  {
    variants: {
      role: {
        assistant: 'rounded-xl rounded-bl-sm bg-surface-sunken text-fg',
        user: 'rounded-xl rounded-br-sm bg-primary text-primary-fg',
      },
      status: { sent: '', error: '' },
    },
    compoundVariants: [
      { role: 'assistant', status: 'error', className: 'bg-danger-subtle text-danger-subtle-fg' },
      { role: 'user', status: 'error', className: 'outline-2 outline-offset-2 outline-danger' },
    ],
    defaultVariants: { role: 'assistant', status: 'sent' },
  },
);

export interface ChatMessageProps extends Omit<ComponentProps<'div'>, 'role'> {
  /** Who sent it. Named `role` to match the Figma property and common chat APIs (not the ARIA role). */
  role?: ChatRole;
  status?: ChatMessageStatus;
  time?: ReactNode;
  onRetry?: () => void;
  /** Name read before the message by screen readers. */
  speaker?: string;
}

export function ChatMessage({
  role = 'assistant',
  status = 'sent',
  time,
  onRetry,
  speaker,
  className,
  children,
  ...props
}: ChatMessageProps) {
  const user = role === 'user';
  const error = status === 'error';
  return (
    <div
      data-role={role}
      className={cn('flex items-end gap-2', user && 'justify-end', className)}
      {...props}
    >
      {!user && <ChatBotAvatar />}
      <div className={cn('flex min-w-0 flex-1 flex-col gap-1', user ? 'items-end' : 'items-start')}>
        <div className={chatBubbleVariants({ role, status })}>
          <span className="sr-only">{speaker ?? (user ? 'You' : 'Atlas')}: </span>
          {children}
        </div>
        {(time || error) && (
          <div className="flex items-center gap-1 type-caption text-fg-subtle">
            {error && (
              <>
                <AlertTriangleIcon className="size-3.5 text-danger" />
                <button
                  type="button"
                  onClick={onRetry}
                  className="rounded-sm text-danger underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                >
                  {user ? 'Not sent · Retry' : 'Couldn’t answer · Retry'}
                </button>
                {time && <span aria-hidden>·</span>}
              </>
            )}
            {time && <span>{time}</span>}
          </div>
        )}
      </div>
    </div>
  );
}

/* ──────────────────────────────── Typing ──────────────────────────────── */

export function ChatTyping({
  label = 'Atlas is typing',
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div className={cn('flex items-end gap-2', className)}>
      <ChatBotAvatar />
      <span className="inline-flex items-center gap-1 rounded-xl rounded-bl-sm bg-surface-sunken px-3 py-3">
        {[0, 150, 300].map((d) => (
          <span
            key={d}
            aria-hidden
            style={{ animationDelay: `${d}ms` }}
            className="size-1.5 animate-bounce rounded-full bg-fg-muted motion-reduce:animate-none"
          />
        ))}
        <span className="sr-only">{label}</span>
      </span>
    </div>
  );
}

/* ──────────────────────────────── Composer ────────────────────────────── */

export interface ChatComposerProps {
  onSend: (text: string) => void;
  /** Shows the attach button when set. */
  onAttach?: () => void;
  placeholder?: string;
  /** Accessible name of the text box. */
  label?: string;
  disabled?: boolean;
  className?: string;
}

/** Enter sends, Shift+Enter adds a line. Grows with its content up to 6 lines. */
export function ChatComposer({
  onSend,
  onAttach,
  placeholder = 'Ask about a technique…',
  label = 'Message',
  disabled,
  className,
}: ChatComposerProps) {
  const [value, setValue] = useState('');
  const empty = value.trim().length === 0;

  const send = (e?: FormEvent) => {
    e?.preventDefault();
    if (empty || disabled) return;
    onSend(value.trim());
    setValue('');
  };
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) send(e);
  };

  return (
    <form
      onSubmit={send}
      className={cn(
        'flex items-end gap-1 rounded-xl border border-border-input bg-surface p-1.5 transition-colors',
        'has-focus-visible:border-primary has-focus-visible:outline-4 has-focus-visible:outline-ring-subtle',
        disabled && 'bg-surface-sunken opacity-60',
        className,
      )}
    >
      {onAttach && (
        <Button
          variant="ghost"
          size="icon"
          className="size-8"
          aria-label="Attach a file"
          onClick={onAttach}
          disabled={disabled}
        >
          <PaperclipIcon className="size-4" />
        </Button>
      )}
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        aria-label={label}
        disabled={disabled}
        rows={1}
        className="[field-sizing:content] max-h-36 min-h-8 flex-1 resize-none bg-transparent px-2 py-1.5 type-body-sm text-fg outline-none placeholder:text-fg-subtle"
      />
      <Button
        type="submit"
        size="icon"
        className="size-8"
        aria-label="Send"
        disabled={disabled || empty}
      >
        <SendIcon className="size-4" />
      </Button>
    </form>
  );
}

/* ──────────────────────────────── Panel ───────────────────────────────── */

export interface ChatMessageData {
  id: string;
  role: ChatRole;
  content: string;
  time?: string;
  status?: ChatMessageStatus;
}

export interface ChatProps extends Omit<ComponentProps<'section'>, 'title'> {
  messages: ChatMessageData[];
  onSend: (text: string) => void;
  onRetry?: (id: string) => void;
  onClose?: () => void;
  onAttach?: () => void;
  /** Shows the typing indicator. */
  typing?: boolean;
  /** Prompt chips. Clicking one sends it. */
  suggestions?: string[];
  title?: ReactNode;
  status?: ReactNode;
  disclaimer?: ReactNode;
  placeholder?: string;
}

/**
 * Chatbot panel ("Ask Atlas"). The message list is a live log so new replies are announced.
 * Data and streaming stay outside: pass messages in, get text out through onSend.
 */
export function Chat({
  messages,
  onSend,
  onRetry,
  onClose,
  onAttach,
  typing,
  suggestions,
  title = 'Ask Atlas',
  status = 'Online · replies in seconds',
  disclaimer = 'Atlas can make mistakes. Check technique with your coach.',
  placeholder,
  className,
  ...props
}: ChatProps) {
  const titleId = useId();
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length, typing]);

  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        'flex h-144 max-h-[calc(100dvh-8rem)] w-100 max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-xl border border-border bg-surface-raised shadow-lg',
        className,
      )}
      {...props}
    >
      <header className="flex items-center gap-3 border-b border-border px-4 py-3">
        <ChatBotAvatar className="size-9" />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h2 id={titleId} className="type-label text-fg">
            {title}
          </h2>
          <p className="flex items-center gap-1.5 type-caption text-fg-muted">
            <span aria-hidden className="size-2 rounded-full bg-success" />
            {status}
          </p>
        </div>
        {onClose && (
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            aria-label="Close chat"
            onClick={onClose}
          >
            <XIcon className="size-4" />
          </Button>
        )}
      </header>

      <div
        ref={logRef}
        role="log"
        aria-live="polite"
        aria-label="Conversation"
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- the log scrolls; keyboard users must be able to focus it to scroll (WCAG 2.1.1, axe scrollable-region-focusable)
        tabIndex={0}
        className="flex flex-1 flex-col gap-4 overflow-y-auto bg-surface p-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        {messages.map((m) => (
          <ChatMessage
            key={m.id}
            role={m.role}
            status={m.status}
            time={m.time}
            onRetry={onRetry && (() => onRetry(m.id))}
          >
            {m.content}
          </ChatMessage>
        ))}
        {typing && <ChatTyping />}
      </div>

      {suggestions && suggestions.length > 0 && (
        <div
          className="flex flex-wrap gap-2 px-4 pt-3"
          role="group"
          aria-label="Suggested questions"
        >
          {suggestions.map((s) => (
            <Chip key={s} onClick={() => onSend(s)} disabled={typing}>
              {s}
            </Chip>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-2 p-4 pt-3">
        <ChatComposer onSend={onSend} onAttach={onAttach} placeholder={placeholder} />
        {disclaimer && <p className="text-center type-caption text-fg-subtle">{disclaimer}</p>}
      </div>
    </section>
  );
}

/* ──────────────────────────────── Launcher ────────────────────────────── */

export interface ChatLauncherProps extends Omit<ComponentProps<'button'>, 'onClick'> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Unread count shown on the badge. 0 hides it. */
  unread?: number;
}

/** Floating button that opens the chat. Pass the panel's id as aria-controls. */
export function ChatLauncher({
  open,
  onOpenChange,
  unread = 0,
  className,
  ...props
}: ChatLauncherProps) {
  const label = open ? 'Close chat' : unread > 0 ? `Open chat, ${unread} unread` : 'Open chat';
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-label={label}
      onClick={() => onOpenChange(!open)}
      className={cn(
        'fixed right-6 bottom-6 z-40 inline-flex size-14 items-center justify-center rounded-full bg-primary text-primary-fg shadow-lg transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        className,
      )}
      {...props}
    >
      {open ? <XIcon className="size-6" /> : <MessageCircleIcon className="size-6" />}
      {!open && unread > 0 && (
        <span
          aria-hidden
          className="absolute -top-0.5 -right-0.5 inline-flex size-5 items-center justify-center rounded-full bg-danger type-caption text-danger-fg ring-2 ring-bg"
        >
          {unread > 9 ? '9+' : unread}
        </span>
      )}
    </button>
  );
}
