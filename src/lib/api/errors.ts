export type ApiErrorKind = 'http' | 'network' | 'timeout' | 'parse' | 'aborted';

/** One error type for every failure mode, so UI code can branch on `kind` instead of guessing. */
export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status?: number;
  readonly details?: unknown;

  constructor(
    kind: ApiErrorKind,
    message: string,
    opts: { status?: number; details?: unknown; cause?: unknown } = {},
  ) {
    super(message, { cause: opts.cause });
    this.name = 'ApiError';
    this.kind = kind;
    this.status = opts.status;
    this.details = opts.details;
  }

  get isNotFound() {
    return this.kind === 'http' && this.status === 404;
  }

  /** Retrying a 4xx or a schema mismatch won't help; retrying a network blip or 5xx might. */
  get isRetryable() {
    return (
      this.kind === 'network' ||
      this.kind === 'timeout' ||
      (this.kind === 'http' && (this.status ?? 0) >= 500)
    );
  }
}

/** Human copy for an error — keeps wording consistent across the app. */
export function describeError(error: unknown): string {
  if (!(error instanceof ApiError)) return 'Something went wrong.';
  switch (error.kind) {
    case 'network':
      return 'Can’t reach the server. Check your connection and try again.';
    case 'timeout':
      return 'The request took too long. Try again.';
    case 'parse':
      return 'We got an unexpected response from the server.';
    case 'aborted':
      return 'The request was cancelled.';
    case 'http':
      if (error.status === 404) return 'We couldn’t find that.';
      if (error.status === 429) return 'Too many requests — wait a moment and try again.';
      return error.status && error.status >= 500
        ? 'The server had a problem. Try again shortly.'
        : error.message;
  }
}
