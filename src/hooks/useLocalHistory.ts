import { useCallback, useState } from 'react';
import { appendHistoryEntry, clearHistory, deleteHistoryEntry, readHistory } from '@/lib/storage';
import { type AppError, normalizeError } from '@/lib/utils';
import type { HistoryEntry } from '@/types';

interface UseLocalHistoryResult {
  readonly entries: readonly HistoryEntry[];
  readonly error: AppError | null;
  readonly addEntry: (entry: HistoryEntry) => void;
  readonly removeEntry: (id: string) => void;
  readonly clearAll: () => void;
  readonly refresh: () => void;
}

function loadInitialHistory(): { entries: HistoryEntry[]; error: AppError | null } {
  try {
    return { entries: readHistory(), error: null };
  } catch (err) {
    return { entries: [], error: normalizeError(err) };
  }
}

export function useLocalHistory(): UseLocalHistoryResult {
  const [initial] = useState(loadInitialHistory);
  const [entries, setEntries] = useState<readonly HistoryEntry[]>(initial.entries);
  const [error, setError] = useState<AppError | null>(initial.error);

  const refresh = useCallback(() => {
    try {
      setEntries(readHistory());
      setError(null);
    } catch (err) {
      setError(normalizeError(err));
    }
  }, []);

  const addEntry = useCallback((entry: HistoryEntry) => {
    try {
      const updated = appendHistoryEntry(entry);
      setEntries(updated);
      setError(null);
    } catch (err) {
      setError(normalizeError(err));
    }
  }, []);

  const removeEntry = useCallback((id: string) => {
    try {
      const updated = deleteHistoryEntry(id);
      setEntries(updated);
      setError(null);
    } catch (err) {
      setError(normalizeError(err));
    }
  }, []);

  const clearAll = useCallback(() => {
    try {
      clearHistory();
      setEntries([]);
      setError(null);
    } catch (err) {
      setError(normalizeError(err));
    }
  }, []);

  return { entries, error, addEntry, removeEntry, clearAll, refresh };
}
