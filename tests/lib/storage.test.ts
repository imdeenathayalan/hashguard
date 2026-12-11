import { beforeEach, describe, expect, it } from 'vitest';
import { STORAGE_KEYS } from '@/constants';
import {
  appendHistoryEntry,
  clearHistory,
  deleteHistoryEntry,
  exportHistoryToCsv,
  exportHistoryToJson,
  readHistory,
} from '@/lib/storage';
import { AppError } from '@/lib/utils';
import type { HistoryEntry } from '@/types';

const SAMPLE_ENTRY: HistoryEntry = {
  id: 'entry-1',
  kind: 'text-hash',
  algorithm: 'SHA-256',
  label: 'Text input (3 B)',
  digestHex: 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
  status: 'generated',
  byteLength: 3,
  createdAt: '2026-12-10T09:00:00.000Z',
};

describe('historyStorage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('returns an empty array when no history is stored', () => {
    expect(readHistory()).toEqual([]);
  });

  it('appends, deletes, and clears history entries', () => {
    const updated = appendHistoryEntry(SAMPLE_ENTRY);
    expect(updated).toHaveLength(1);
    expect(readHistory()).toEqual([SAMPLE_ENTRY]);

    const afterDelete = deleteHistoryEntry('entry-1');
    expect(afterDelete).toEqual([]);

    appendHistoryEntry(SAMPLE_ENTRY);
    clearHistory();
    expect(readHistory()).toEqual([]);
  });

  it('filters out malformed entries and throws AppError on corrupted JSON', () => {
    window.localStorage.setItem(
      STORAGE_KEYS.HISTORY,
      JSON.stringify([SAMPLE_ENTRY, { id: 'bad', algorithm: 'INVALID' }])
    );
    expect(readHistory()).toEqual([SAMPLE_ENTRY]);

    window.localStorage.setItem(STORAGE_KEYS.HISTORY, '{invalid-json');
    expect(() => readHistory()).toThrowError(AppError);
  });

  it('exports history to CSV and JSON safely', () => {
    const formulaEntry: HistoryEntry = {
      ...SAMPLE_ENTRY,
      id: 'entry-2',
      label: '=CMD()dangerous',
    };

    const csv = exportHistoryToCsv([formulaEntry]);
    expect(csv).toContain('"\'=CMD()dangerous"');

    const json = exportHistoryToJson([SAMPLE_ENTRY]);
    expect(JSON.parse(json)).toEqual([SAMPLE_ENTRY]);
  });
});
