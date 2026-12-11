import { useRef, useState } from 'react';
import { useHistoryContext, useToast } from '@/app/providers';
import { CloseIcon, CompareIcon, TrashIcon } from '@/components/icons';
import { ErrorBanner } from '@/components/shared';
import { Button, CopyButton, FileDropzone, ProgressBar } from '@/components/ui';
import { compareFilesByHash } from '@/lib/crypto';
import { type AppError, formatBytes, normalizeError } from '@/lib/utils';
import type { FileComparisonResult, HashProgress } from '@/types';

function HashDiffView({ hashA, hashB }: { readonly hashA: string; readonly hashB: string }) {
  const charsA = Array.from(hashA);
  const charsB = Array.from(hashB);

  return (
    <div className="space-y-1.5">
      <p className="font-mono text-[10px] uppercase tracking-wider text-[#686E75]">Digest Diff</p>
      <div className="space-y-1.5 rounded-[2px] border border-[#DEE2E6] bg-white p-4 font-mono text-xs dark:border-[#262930] dark:bg-[#16181D]">
        <div className="break-all">
          <span className="mr-2 text-[#686E75]">A:</span>
          {charsA.map((ch, idx) => {
            const differs = ch !== charsB[idx];
            return (
              <span
                key={`a-${String(idx)}`}
                className={
                  differs
                    ? 'bg-[#DFC4C6] font-semibold text-[#7D3B3F] dark:bg-[#442A2C] dark:text-[#C27676]'
                    : 'text-[#181A1F] dark:text-[#9BA1A6]'
                }
              >
                {ch}
              </span>
            );
          })}
        </div>
        <div className="break-all">
          <span className="mr-2 text-[#686E75]">B:</span>
          {charsB.map((ch, idx) => {
            const differs = ch !== charsA[idx];
            return (
              <span
                key={`b-${String(idx)}`}
                className={
                  differs
                    ? 'bg-[#DFC4C6] font-semibold text-[#7D3B3F] dark:bg-[#442A2C] dark:text-[#C27676]'
                    : 'text-[#181A1F] dark:text-[#9BA1A6]'
                }
              >
                {ch}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function HashComparisonPanel() {
  const { addEntry } = useHistoryContext();
  const { showToast } = useToast();

  const [fileA, setFileA] = useState<File | null>(null);
  const [fileB, setFileB] = useState<File | null>(null);
  const [result, setResult] = useState<FileComparisonResult | null>(null);
  const [isComparing, setIsComparing] = useState(false);
  const [progress, setProgress] = useState<HashProgress | null>(null);
  const [error, setError] = useState<AppError | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  const handleCompare = async () => {
    setError(null);
    setResult(null);

    if (!fileA || !fileB) {
      setError(
        normalizeError(
          new Error('Please select both File A and File B to compare.'),
          'INVALID_INPUT',
          'Please select both File A and File B to compare.'
        )
      );
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setIsComparing(true);
    setProgress({ bytesProcessed: 0, totalBytes: fileA.size + fileB.size, percentage: 0 });

    try {
      const comparison = await compareFilesByHash(fileA, fileB, 'SHA-256', {
        signal: controller.signal,
        onProgress: setProgress,
      });
      setResult(comparison);

      addEntry({
        id: `${String(Date.now())}-${Math.random().toString(36).slice(2, 8)}`,
        kind: 'file-compare',
        algorithm: 'SHA-256',
        label: `${comparison.fileAName} vs ${comparison.fileBName}`,
        digestHex: comparison.fileAHash,
        status: comparison.isIdentical ? 'match' : 'mismatch',
        byteLength: comparison.fileASize,
        createdAt: comparison.comparedAt,
      });

      showToast(
        comparison.isIdentical ? 'Files are identical' : 'Files differ',
        comparison.isIdentical ? 'success' : 'info'
      );
    } catch (err) {
      setError(normalizeError(err));
    } finally {
      abortRef.current = null;
      setIsComparing(false);
    }
  };

  const handleClear = () => {
    abortRef.current?.abort();
    setFileA(null);
    setFileB(null);
    setResult(null);
    setProgress(null);
    setError(null);
  };

  return (
    <div className="flex min-h-full flex-col">
      <section className="border-b border-[#DEE2E6] bg-white dark:border-[#262930] dark:bg-[#16181D]">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DEE2E6] px-6 py-3.5 dark:border-[#262930]">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#181A1F] dark:text-[#ECEEF2]">
            Compare Files (SHA-256)
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              disabled={isComparing}
              onClick={() => {
                void handleCompare();
              }}
            >
              <CompareIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isComparing ? 'Comparing...' : 'Compare Files'}</span>
            </Button>

            {isComparing && (
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  abortRef.current?.abort();
                }}
              >
                <CloseIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Cancel</span>
              </Button>
            )}

            <Button variant="secondary" size="sm" disabled={isComparing} onClick={handleClear}>
              <TrashIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear</span>
            </Button>
          </div>
        </header>

        <div className="grid divide-y divide-[#DEE2E6] md:grid-cols-2 md:divide-x md:divide-y-0 dark:divide-[#262930]">
          <div className="p-6">
            <FileDropzone
              file={fileA}
              onFileSelect={(selected) => {
                setFileA(selected);
                setResult(null);
                setError(null);
              }}
              label="File A"
              disabled={isComparing}
            />
          </div>
          <div className="p-6">
            <FileDropzone
              file={fileB}
              onFileSelect={(selected) => {
                setFileB(selected);
                setResult(null);
                setError(null);
              }}
              label="File B"
              disabled={isComparing}
            />
          </div>
        </div>

        {(isComparing || error) && (
          <div className="space-y-3 border-t border-[#DEE2E6] px-6 py-4 dark:border-[#262930]">
            {isComparing && progress && (
              <ProgressBar progress={progress} label="Hashing (SHA-256)" />
            )}
            <ErrorBanner error={error} />
          </div>
        )}
      </section>

      <section className="flex-1 p-6">
        {result ? (
          <div className="space-y-5">
            <div
              role="status"
              className={`rounded-[2px] border px-4 py-3 ${
                result.isIdentical
                  ? 'border-[#C8D8CE] bg-[#EFF4F1] text-[#345942] dark:border-[#2B3B32] dark:bg-[#161D1A] dark:text-[#7CA38A]'
                  : 'border-[#DFC4C6] bg-[#F7EFF0] text-[#7D3B3F] dark:border-[#442A2C] dark:bg-[#211617] dark:text-[#C27676]'
              }`}
            >
              <p className="font-mono text-xs font-semibold uppercase tracking-wider">
                {result.isIdentical ? 'IDENTICAL — Matching Digests' : 'DIFFERENT — Digests Differ'}
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2 rounded-[2px] border border-[#DEE2E6] bg-white p-4 dark:border-[#262930] dark:bg-[#16181D]">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#686E75]">
                    File A
                  </span>
                  <CopyButton value={result.fileAHash} label="Copy" />
                </div>
                <p className="truncate font-mono text-xs font-medium text-[#181A1F] dark:text-[#ECEEF2]">
                  {result.fileAName}
                </p>
                <p className="font-mono text-[11px] text-[#5C636A] dark:text-[#9BA1A6]">
                  {formatBytes(result.fileASize)}
                </p>
                <p className="break-all font-mono text-xs text-[#181A1F] dark:text-[#ECEEF2]">
                  {result.fileAHash}
                </p>
              </div>

              <div className="space-y-2 rounded-[2px] border border-[#DEE2E6] bg-white p-4 dark:border-[#262930] dark:bg-[#16181D]">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#686E75]">
                    File B
                  </span>
                  <CopyButton value={result.fileBHash} label="Copy" />
                </div>
                <p className="truncate font-mono text-xs font-medium text-[#181A1F] dark:text-[#ECEEF2]">
                  {result.fileBName}
                </p>
                <p className="font-mono text-[11px] text-[#5C636A] dark:text-[#9BA1A6]">
                  {formatBytes(result.fileBSize)}
                </p>
                <p className="break-all font-mono text-xs text-[#181A1F] dark:text-[#ECEEF2]">
                  {result.fileBHash}
                </p>
              </div>
            </div>

            {!result.isIdentical && (
              <HashDiffView hashA={result.fileAHash} hashB={result.fileBHash} />
            )}
          </div>
        ) : (
          <div className="flex h-full min-h-[200px] items-center justify-center rounded-[2px] border border-dashed border-[#DEE2E6] text-xs text-[#686E75] dark:border-[#262930]">
            Select two files to compare their SHA-256 digests.
          </div>
        )}
      </section>
    </div>
  );
}
