import { useId, useState, type DragEvent, type ReactNode } from 'react';

import { cn } from '@/lib/cn';

import { AlertTriangleIcon, CheckCircleIcon, FileIcon, UploadIcon, XIcon } from '../icons';

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB'];
  let v = bytes / 1024;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${v.toFixed(v < 10 ? 1 : 0)} ${units[i]}`;
}

export interface FileUploadProps {
  onFiles: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  /** Bytes. Larger files are rejected with an error message. */
  maxSize?: number;
  title?: ReactNode;
  hint?: ReactNode;
  /** External error (e.g. from the server). */
  error?: string;
  disabled?: boolean;
  className?: string;
}

/**
 * Dropzone (PrimeNG `FileUpload`, Bootstrap form-file, Material file input pattern).
 * A <label> wraps a visually hidden <input type="file">, so click, keyboard and drop all work.
 */
export function FileUpload({
  onFiles,
  accept,
  multiple,
  maxSize,
  title = 'Drop files here or browse',
  hint,
  error,
  disabled,
  className,
}: FileUploadProps) {
  const id = useId();
  const [dragover, setDragover] = useState(false);
  const [sizeError, setSizeError] = useState<string>();
  const shownError = error ?? sizeError;

  const take = (list: FileList | null) => {
    if (!list) return;
    const files = Array.from(list);
    const tooBig = maxSize ? files.find((f) => f.size > maxSize) : undefined;
    if (tooBig && maxSize) {
      setSizeError(`${tooBig.name} is over ${formatBytes(maxSize)}. Try a smaller file.`);
      return;
    }
    setSizeError(undefined);
    onFiles(multiple ? files : files.slice(0, 1));
  };
  const onDrag = (e: DragEvent, over: boolean) => {
    e.preventDefault();
    if (!disabled) setDragover(over);
  };

  return (
    <label
      htmlFor={id}
      data-dragover={dragover || undefined}
      data-invalid={shownError ? true : undefined}
      onDragOver={(e) => onDrag(e, true)}
      onDragLeave={(e) => onDrag(e, false)}
      onDrop={(e) => {
        onDrag(e, false);
        if (!disabled) take(e.dataTransfer.files);
      }}
      className={cn(
        'flex cursor-pointer flex-col items-center gap-3 rounded-xl border border-dashed border-border-strong bg-surface px-8 py-10 text-center transition-colors',
        'hover:bg-surface-sunken has-focus-visible:outline-2 has-focus-visible:outline-ring',
        'data-dragover:border-primary data-dragover:bg-accent-subtle',
        'data-invalid:border-danger data-invalid:bg-danger-subtle',
        disabled && 'pointer-events-none opacity-50',
        className,
      )}
    >
      <span className="inline-flex size-11 items-center justify-center rounded-full bg-surface-sunken">
        <UploadIcon
          className={cn('size-5', shownError ? 'text-danger' : dragover ? 'text-primary' : 'text-fg-muted')}
        />
      </span>
      <span
        className={cn(
          'type-label',
          shownError ? 'text-danger-subtle-fg' : dragover ? 'text-accent-subtle-fg' : 'text-fg',
        )}
      >
        {title}
      </span>
      {(shownError || hint) && (
        <span
          role={shownError ? 'alert' : undefined}
          className={cn('type-body-sm', shownError ? 'text-danger-subtle-fg' : 'text-fg-muted')}
        >
          {shownError ?? hint}
        </span>
      )}
      <input
        id={id}
        type="file"
        className="sr-only"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onChange={(e) => {
          take(e.target.files);
          e.target.value = '';
        }}
      />
    </label>
  );
}

export type FileUploadStatus = 'uploading' | 'complete' | 'error';

export interface FileUploadItemProps {
  name: string;
  size: number;
  status: FileUploadStatus;
  /** 0–100, shown while uploading. */
  progress?: number;
  errorMessage?: string;
  onRemove?: () => void;
  className?: string;
}

export function FileUploadItem({
  name,
  size,
  status,
  progress = 0,
  errorMessage = 'Upload failed',
  onRemove,
  className,
}: FileUploadItemProps) {
  const pct = status === 'uploading' ? Math.min(100, Math.max(0, progress)) : 100;
  const meta =
    status === 'uploading'
      ? `${formatBytes(size)} · ${Math.round(pct)}%`
      : status === 'complete'
        ? `${formatBytes(size)} · Uploaded`
        : errorMessage;
  return (
    <div
      className={cn(
        'flex items-center gap-3 rounded-lg border bg-surface p-3',
        status === 'error' ? 'border-danger' : 'border-border',
        className,
      )}
    >
      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-surface-sunken">
        <FileIcon className="size-5 text-fg-muted" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="truncate type-label text-fg">{name}</span>
        <span className={cn('type-caption', status === 'error' ? 'text-danger' : 'text-fg-subtle')}>{meta}</span>
        <div
          role="progressbar"
          aria-label={`Uploading ${name}`}
          aria-valuenow={Math.round(pct)}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-1 overflow-hidden rounded-full bg-surface-sunken"
        >
          <div
            className={cn(
              'h-full rounded-full transition-[width]',
              status === 'error' ? 'bg-danger' : status === 'complete' ? 'bg-success' : 'bg-primary',
            )}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
      {status === 'complete' && <CheckCircleIcon className="size-5 shrink-0 text-success" />}
      {status === 'error' && <AlertTriangleIcon className="size-5 shrink-0 text-danger" />}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={status === 'uploading' ? `Cancel ${name}` : `Remove ${name}`}
          className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-fg-muted hover:bg-surface-sunken hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
        >
          <XIcon className="size-4" />
        </button>
      )}
    </div>
  );
}
