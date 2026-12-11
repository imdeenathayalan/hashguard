import { MAX_HISTORY_ITEMS, STORAGE_KEYS } from '@/constants';
import { AppError, isSupportedAlgorithm, normalizeError } from '@/lib/utils';
import type { HistoryEntry, HistoryEntryKind, HistoryStatus } from '@/types';

const VALID_KINDS = new Set<HistoryEntryKind>([
  'text-hash',
  'file-hash',
  'file-verify',
  'file-compare',
]);

const VALID_STATUSES = new Set<HistoryStatus>(['generated', 'match', 'mismatch', 'error']);

function getStorage(): Storage {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    throw new AppError('STORAGE_UNAVAILABLE', 'LocalStorage is not available in this environment.');
  }
  return window.localStorage;
}

function isHistoryEntry(value: unknown): value is HistoryEntry {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    candidate.id.length > 0 &&
    typeof candidate.kind === 'string' &&
    VALID_KINDS.has(candidate.kind as HistoryEntryKind) &&
    typeof candidate.algorithm === 'string' &&
    isSupportedAlgorithm(candidate.algorithm) &&
    typeof candidate.label === 'string' &&
    typeof candidate.digestHex === 'string' &&
    typeof candidate.status === 'string' &&
    VALID_STATUSES.has(candidate.status as HistoryStatus) &&
    typeof candidate.createdAt === 'string' &&
    !Number.isNaN(Date.parse(candidate.createdAt))
  );
}

export function readHistory(): HistoryEntry[] {
  const storage = getStorage();
  const raw = storage.getItem(STORAGE_KEYS.HISTORY);
  if (!raw) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      throw new AppError('STORAGE_PARSE_FAILED', 'Stored history payload is not an array.');
    }
    return parsed.filter(isHistoryEntry);
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw normalizeError(error, 'STORAGE_PARSE_FAILED', 'Failed to parse local hash history.');
  }
}

export function writeHistory(entries: readonly HistoryEntry[]): void {
  const storage = getStorage();
  const bounded = entries.slice(0, MAX_HISTORY_ITEMS);

  try {
    storage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(bounded));
  } catch (error) {
    if (error instanceof DOMException && error.name === 'QuotaExceededError') {
      throw new AppError(
        'STORAGE_QUOTA_EXCEEDED',
        'LocalStorage quota exceeded while saving hash history.',
        error
      );
    }
    throw normalizeError(error, 'STORAGE_UNAVAILABLE', 'Failed to write history to LocalStorage.');
  }
}

export function appendHistoryEntry(entry: HistoryEntry): HistoryEntry[] {
  let existing: HistoryEntry[] = [];
  try {
    existing = readHistory();
  } catch {
    // If previous storage was corrupted, reset cleanly rather than blocking new operations
    existing = [];
  }

  const next = [entry, ...existing.filter((item) => item.id !== entry.id)].slice(
    0,
    MAX_HISTORY_ITEMS
  );
  writeHistory(next);
  return next;
}

export function deleteHistoryEntry(id: string): HistoryEntry[] {
  const existing = readHistory();
  const next = existing.filter((item) => item.id !== id);
  writeHistory(next);
  return next;
}

export function clearHistory(): void {
  const storage = getStorage();
  storage.removeItem(STORAGE_KEYS.HISTORY);
}

function escapeCsvCell(value: string): string {
  const neutralized = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export function exportHistoryToCsv(entries: readonly HistoryEntry[]): string {
  const headers = ['ID', 'Kind', 'Algorithm', 'Label', 'Digest', 'Status', 'Bytes', 'CreatedAt'];
  const rows = entries.map((entry) => [
    escapeCsvCell(entry.id),
    escapeCsvCell(entry.kind),
    escapeCsvCell(entry.algorithm),
    escapeCsvCell(entry.label),
    escapeCsvCell(entry.digestHex),
    escapeCsvCell(entry.status),
    escapeCsvCell(entry.byteLength !== undefined ? String(entry.byteLength) : ''),
    escapeCsvCell(entry.createdAt),
  ]);

  return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
}

export function exportHistoryToJson(entries: readonly HistoryEntry[]): string {
  return JSON.stringify(entries, null, 2);
}
