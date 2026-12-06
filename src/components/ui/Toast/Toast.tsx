import { Toast as BaseToast } from '@base-ui/react/toast';
import { useCallback, type ReactNode } from 'react';

import { cn } from '@/lib/cn';

import { AlertTriangleIcon, CheckCircleIcon, InfoIcon, XIcon } from '../icons';

export type ToastTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

const TONE_ICON: Record<ToastTone, { Icon: typeof InfoIcon; className: string }> = {
  neutral: { Icon: InfoIcon, className: 'text-fg-muted' },
  success: { Icon: CheckCircleIcon, className: 'text-success' },
  warning: { Icon: AlertTriangleIcon, className: 'text-warning' },
  danger: { Icon: AlertTriangleIcon, className: 'text-danger' },
  info: { Icon: InfoIcon, className: 'text-info' },
};

function ToastList() {
  const { toasts } = BaseToast.useToastManager();
  return toasts.map((toast) => {
    const tone = (toast.type as ToastTone | undefined) ?? 'neutral';
    const { Icon, className } = TONE_ICON[tone] ?? TONE_ICON.neutral;
    return (
      <BaseToast.Root
        key={toast.id}
        toast={toast}
        className={cn(
          'w-90 rounded-lg border border-border bg-surface-raised p-4 shadow-lg',
          'transition-[opacity,translate] duration-200',
          'data-starting-style:translate-y-2 data-starting-style:opacity-0',
          'data-ending-style:opacity-0',
        )}
      >
        <BaseToast.Content className="flex items-start gap-3">
          <Icon className={cn('size-5 shrink-0', className)} />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <BaseToast.Title className="type-heading-sm text-fg">{toast.title}</BaseToast.Title>
            {toast.description && (
              <BaseToast.Description className="type-body-sm text-fg-muted">
                {toast.description}
              </BaseToast.Description>
            )}
          </div>
          <BaseToast.Close
            aria-label="Dismiss notification"
            className="rounded-sm text-fg-subtle hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
          >
            <XIcon className="size-4" />
          </BaseToast.Close>
        </BaseToast.Content>
      </BaseToast.Root>
    );
  });
}

/** Mount once near the root. Renders the live region + viewport for every toast. */
export function ToastProvider({ children }: { children: ReactNode }) {
  return (
    <BaseToast.Provider>
      {children}
      <BaseToast.Portal>
        <BaseToast.Viewport className="fixed right-4 bottom-4 z-50 flex flex-col gap-2 outline-none">
          <ToastList />
        </BaseToast.Viewport>
      </BaseToast.Portal>
    </BaseToast.Provider>
  );
}

/** `const { toast } = useToast(); toast({ title, description, tone })` */
export function useToast() {
  const manager = BaseToast.useToastManager();
  const toast = useCallback(
    ({ title, description, tone = 'neutral', timeout }: { title: string; description?: string; tone?: ToastTone; timeout?: number }) =>
      manager.add({ title, description, type: tone, timeout }),
    [manager],
  );
  return { toast };
}
