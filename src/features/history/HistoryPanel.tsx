import { useMemo, useState } from 'react';
import { useHistoryContext, useToast } from '@/app/providers';
import { DownloadIcon, TrashIcon } from '@/components/icons';
import { ErrorBanner } from '@/components/shared';
import { Badge, Button, CopyButton, Modal } from '@/components/ui';
import { HASH_ALGORITHMS } from '@/constants';
import { exportHistoryToCsv, exportHistoryToJson } from '@/lib/storage';
import { downloadTextFile, formatBytes, formatTimestamp } from '@/lib/utils';
import type { HashAlgorithm } from '@/types';

type AlgorithmFilter = 'ALL' | HashAlgorithm;

export function HistoryPanel() {
  const { entries, error, removeEntry, clearAll } = useHistoryContext();
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [algorithmFilter, setAlgorithmFilter] = useState<AlgorithmFilter>('ALL');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const filteredEntries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return entries.filter((entry) => {
      if (algorithmFilter !== 'ALL' && entry.algorithm !== algorithmFilter) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        entry.label.toLowerCase().includes(query) ||
        entry.digestHex.toLowerCase().includes(query) ||
        entry.algorithm.toLowerCase().includes(query)
      );
    });
  }, [entries, searchQuery, algorithmFilter]);

  const handleExportCsv = () => {
    const csv = exportHistoryToCsv(filteredEntries);
    downloadTextFile('hashguard-history.csv', csv, 'text/csv;charset=utf-8');
    showToast('Exported CSV', 'info');
  };

  const handleExportJson = () => {
    const json = exportHistoryToJson(filteredEntries);
    downloadTextFile('hashguard-history.json', json, 'application/json;charset=utf-8');
    showToast('Exported JSON', 'info');
  };

  const handleConfirmClear = () => {
    clearAll();
    setConfirmClearOpen(false);
    showToast('History cleared', 'info');
  };

  return (
    <div className="flex min-h-full flex-col">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DEE2E6] bg-white px-6 py-3.5 dark:border-[#262930] dark:bg-[#16181D]">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#181A1F] dark:text-[#ECEEF2]">
          Audit History
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            disabled={filteredEntries.length === 0}
            onClick={handleExportCsv}
          >
            <DownloadIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>CSV</span>
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={filteredEntries.length === 0}
            onClick={handleExportJson}
          >
            <DownloadIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>JSON</span>
          </Button>
          <Button
            variant="danger"
            size="sm"
            disabled={entries.length === 0}
            onClick={() => {
              setConfirmClearOpen(true);
            }}
          >
            <TrashIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear All</span>
          </Button>
        </div>
      </header>

      <div className="flex flex-col gap-3 border-b border-[#DEE2E6] bg-[#F8F9FA] px-6 py-3 sm:flex-row dark:border-[#262930] dark:bg-[#0F1115]">
        <input
          type="search"
          aria-label="Search history"
          value={searchQuery}
          onChange={(event) => {
            setSearchQuery(event.target.value);
          }}
          placeholder="Search filename, label, or digest..."
          className="flex-1 rounded-[2px] border border-[#DEE2E6] bg-white px-3 py-1.5 text-xs text-[#181A1F] placeholder:text-[#686E75] focus-visible:outline-2 focus-visible:outline-[#5C636A] dark:border-[#2E333D] dark:bg-[#16181D] dark:text-[#ECEEF2] dark:placeholder:text-[#686E75]"
        />

        <select
          aria-label="Filter by algorithm"
          value={algorithmFilter}
          onChange={(event) => {
            setAlgorithmFilter(event.target.value as AlgorithmFilter);
          }}
          className="rounded-[2px] border border-[#DEE2E6] bg-white px-3 py-1.5 font-mono text-xs text-[#181A1F] focus-visible:outline-2 focus-visible:outline-[#5C636A] dark:border-[#2E333D] dark:bg-[#16181D] dark:text-[#ECEEF2]"
        >
          <option value="ALL">ALL ALGORITHMS</option>
          {HASH_ALGORITHMS.map((algo) => (
            <option key={algo} value={algo}>
              {algo}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="border-b border-[#DEE2E6] px-6 py-3 dark:border-[#262930]">
          <ErrorBanner error={error} />
        </div>
      )}

      <div className="flex-1">
        {filteredEntries.length === 0 ? (
          <div className="flex h-full min-h-[240px] items-center justify-center text-xs text-[#686E75]">
            {entries.length === 0 ? 'No records.' : 'No matching records.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#DEE2E6] bg-[#F8F9FA] font-mono text-[11px] uppercase tracking-wider text-[#5C636A] dark:border-[#262930] dark:bg-[#0B0D10] dark:text-[#9BA1A6]">
                  <th className="px-6 py-2.5 font-medium">Target</th>
                  <th className="px-4 py-2.5 font-medium">Algorithm</th>
                  <th className="px-4 py-2.5 font-medium">Digest</th>
                  <th className="px-4 py-2.5 font-medium">Status</th>
                  <th className="px-4 py-2.5 font-medium">Date</th>
                  <th className="px-6 py-2.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DEE2E6] bg-white dark:divide-[#262930] dark:bg-[#16181D]">
                {filteredEntries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-[#F8F9FA] dark:hover:bg-[#1C1F26]">
                    <td className="max-w-[240px] px-6 py-3">
                      <p className="truncate font-medium text-[#181A1F] dark:text-[#ECEEF2]">
                        {entry.label}
                      </p>
                      {entry.byteLength !== undefined && (
                        <p className="font-mono text-[10px] text-[#686E75]">
                          {formatBytes(entry.byteLength)}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-[#5C636A] dark:text-[#9BA1A6]">
                      {entry.algorithm}
                    </td>
                    <td className="max-w-[420px] px-4 py-3">
                      <code className="block truncate font-mono text-[11px] text-[#181A1F] dark:text-[#ECEEF2]">
                        {entry.digestHex}
                      </code>
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          entry.status === 'match' || entry.status === 'generated'
                            ? 'success'
                            : entry.status === 'mismatch'
                              ? 'danger'
                              : 'warning'
                        }
                      >
                        {entry.status}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-[#686E75]">
                      {formatTimestamp(entry.createdAt)}
                    </td>
                    <td className="px-6 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <CopyButton value={entry.digestHex} label="Copy" />
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`Delete history entry ${entry.label}`}
                          onClick={() => {
                            removeEntry(entry.id);
                            showToast('Record deleted', 'info');
                          }}
                        >
                          <TrashIcon
                            className="h-3.5 w-3.5 text-[#7D3B3F] dark:text-[#C27676]"
                            aria-hidden="true"
                          />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        isOpen={confirmClearOpen}
        title="Clear History"
        onClose={() => {
          setConfirmClearOpen(false);
        }}
      >
        <p className="text-xs leading-relaxed text-[#5C636A] dark:text-[#9BA1A6]">
          Delete all {entries.length} stored records from LocalStorage?
        </p>
        <div className="mt-5 flex justify-end gap-2.5">
          <Button
            variant="secondary"
            onClick={() => {
              setConfirmClearOpen(false);
            }}
          >
            Cancel
          </Button>
          <Button variant="danger" onClick={handleConfirmClear}>
            Clear All
          </Button>
        </div>
      </Modal>
    </div>
  );
}
