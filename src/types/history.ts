import type { HashAlgorithm } from './crypto';

export type HistoryEntryKind = 'text-hash' | 'file-hash' | 'file-verify' | 'file-compare';

export type HistoryStatus = 'generated' | 'match' | 'mismatch' | 'error';

export interface HistoryEntry {
  readonly id: string;
  readonly kind: HistoryEntryKind;
  readonly algorithm: HashAlgorithm;
  readonly label: string;
  readonly digestHex: string;
  readonly status: HistoryStatus;
  readonly byteLength?: number;
  readonly createdAt: string;
}
