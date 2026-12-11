export type ErrorCode =
  | 'CRYPTO_UNAVAILABLE'
  | 'CRYPTO_HASH_FAILED'
  | 'UNSUPPORTED_ALGORITHM'
  | 'HASH_CANCELLED'
  | 'FILE_READ_FAILED'
  | 'INVALID_INPUT'
  | 'STORAGE_UNAVAILABLE'
  | 'STORAGE_QUOTA_EXCEEDED'
  | 'STORAGE_PARSE_FAILED'
  | 'UNKNOWN_ERROR';

export interface SerializedAppError {
  readonly code: ErrorCode;
  readonly message: string;
  readonly causeMessage?: string;
}
