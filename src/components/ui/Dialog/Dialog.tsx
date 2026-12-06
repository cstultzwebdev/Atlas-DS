import { AlertDialog } from '@base-ui/react/alert-dialog';
import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import type { ReactElement, ReactNode } from 'react';

import { cn } from '@/lib/cn';

import { Button } from '../Button';
import { XIcon } from '../icons';

const backdrop = cn(
  // Base UI recommends absolute (not fixed) backdrops for iOS Safari; body is position:relative.
  'absolute inset-0 z-40 bg-overlay/60 transition-opacity duration-200',
  'data-ending-style:opacity-0 data-starting-style:opacity-0',
);
const popup = cn(
  'fixed top-1/2 left-1/2 z-50 flex w-[min(30rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col gap-4',
  'rounded-xl border border-border bg-surface-raised p-6 shadow-lg outline-none',
  'transition-[opacity,scale] duration-200',
  'data-starting-style:scale-95 data-starting-style:opacity-0',
  'data-ending-style:scale-95 data-ending-style:opacity-0',
);

export interface DialogProps {
  /** Element that opens the dialog (usually a Button). */
  trigger: ReactElement;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  /** Footer actions. Wrap a button in <DialogClose> to close on click. */
  footer?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** Base UI Dialog: focus trap, Esc / outside click to close, focus returns to the trigger. */
export function Dialog({
  trigger,
  title,
  description,
  children,
  footer,
  open,
  onOpenChange,
}: DialogProps) {
  return (
    <BaseDialog.Root open={open} onOpenChange={onOpenChange ? (o) => onOpenChange(o) : undefined}>
      <BaseDialog.Trigger render={trigger} />
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className={backdrop} />
        <BaseDialog.Popup className={popup}>
          <div className="flex items-start gap-4">
            <BaseDialog.Title className="flex-1 type-heading-lg text-fg">{title}</BaseDialog.Title>
            <BaseDialog.Close
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Close"
                  className="-mt-1 -mr-2 size-8"
                />
              }
            >
              <XIcon className="size-4" />
            </BaseDialog.Close>
          </div>
          {description && (
            <BaseDialog.Description className="type-body-md text-fg-muted">
              {description}
            </BaseDialog.Description>
          )}
          {children}
          {footer && <div className="flex justify-end gap-3 pt-2">{footer}</div>}
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}

export const DialogClose = BaseDialog.Close;

export interface ConfirmDialogProps {
  trigger: ReactElement;
  title: ReactNode;
  description?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'default' | 'danger';
  onConfirm: () => void;
}

/**
 * Base UI AlertDialog: "a dialog that requires a user response to proceed".
 * The Figma Dialog's tone=danger variant maps here.
 */
export function ConfirmDialog({
  trigger,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'default',
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger render={trigger} />
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className={backdrop} />
        <AlertDialog.Popup className={popup}>
          <AlertDialog.Title className="type-heading-lg text-fg">{title}</AlertDialog.Title>
          {description && (
            <AlertDialog.Description className="type-body-md text-fg-muted">
              {description}
            </AlertDialog.Description>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <AlertDialog.Close render={<Button variant="secondary" />}>
              {cancelLabel}
            </AlertDialog.Close>
            <AlertDialog.Close
              render={<Button variant={tone === 'danger' ? 'danger' : 'primary'} />}
              onClick={onConfirm}
            >
              {confirmLabel}
            </AlertDialog.Close>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
