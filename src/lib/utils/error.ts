import type { ErrorCode, SerializedAppError } from '@/types';

/**
 * Centralized application error carrying a typed ErrorCode for UI and logging.
 */
export class AppError extends Error {
  public readonly code: ErrorCode;
  public readonly causeError?: unknown;

  constructor(code: ErrorCode, message: string, causeError?: unknown) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.causeError = causeError;
  }

  public toJSON(): SerializedAppError {
    return {
      code: this.code,
      message: this.message,
      causeMessage: this.causeError instanceof Error ? this.causeError.message : undefined,
    };
  }
}

/**
 * Normalizes any thrown value into a predictable AppError instance.
 */
export function normalizeError(
  error: unknown,
  fallbackCode: ErrorCode = 'UNKNOWN_ERROR',
  fallbackMessage = 'An unexpected error occurred.'
): AppError {
  if (error instanceof AppError) {
    return error;
  }

  if (error instanceof Error) {
    return new AppError(fallbackCode, error.message || fallbackMessage, error);
  }

  return new AppError(fallbackCode, fallbackMessage, error);
}
