import { useRef, useState } from 'react';
import { useHistoryContext, useToast } from '@/app/providers';
import { CloseIcon, DownloadIcon, TrashIcon, VerifyIcon } from '@/components/icons';
import { ErrorBanner } from '@/components/shared';
import { Badge, Button, CopyButton, FileDropzone, ProgressBar } from '@/components/ui';
import { ALGORITHM_METADATA } from '@/constants';
import { verifyFileHash } from '@/lib/crypto';
import {
  type AppError,
  downloadTextFile,
  formatBytes,
  isValidHexHash,
  normalizeError,
  sanitizeFilename,
} from '@/lib/utils';
import type { FileVerificationResult, HashProgress, VerificationStatus } from '@/types';

export function FileVerifierPanel() {
  const { addEntry } = useHistoryContext();
  const { showToast } = useToast();

  const [file, setFile] = useState<File | null>(null);
  const [expectedHash, setExpectedHash] = useState('');
  const [status, setStatus] = useState<VerificationStatus>('idle');
  const [result, setResult] = useState<FileVerificationResult | null>(null);
  const [progress, setProgress] = useState<HashProgress | null>(null);
  const [error, setError] = useState<AppError | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  const expectedTrimmed = expectedHash.trim();
  const hasExpectedInput = expectedTrimmed.length > 0;
  const isExpectedValid = hasExpectedInput && isValidHexHash(expectedTrimmed, 'SHA-256');

  const handleVerify = async () => {
    setError(null);
    setResult(null);

    if (!file) {
      setStatus('error');
      setError(
        normalizeError(
          new Error('Please select a file to verify.'),
          'INVALID_INPUT',
          'Please select a file to verify.'
        )
      );
      return;
    }

    if (!isExpectedValid) {
      setStatus('invalid-hash');
      setError(
        normalizeError(
          new Error(
            `Invalid SHA-256 hash. Expected ${String(ALGORITHM_METADATA['SHA-256'].hexLength)} hexadecimal characters.`
          ),
          'INVALID_INPUT',
          `Invalid SHA-256 hash. Expected ${String(ALGORITHM_METADATA['SHA-256'].hexLength)} hexadecimal characters.`
        )
      );
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setStatus('processing');
    setProgress({ bytesProcessed: 0, totalBytes: file.size, percentage: 0 });

    try {
      const verification = await verifyFileHash(file, expectedTrimmed, 'SHA-256', {
        signal: controller.signal,
        onProgress: setProgress,
      });
      setResult(verification);
      setStatus(verification.status);

      addEntry({
        id: `${String(Date.now())}-${Math.random().toString(36).slice(2, 8)}`,
        kind: 'file-verify',
        algorithm: 'SHA-256',
        label: verification.fileName,
        digestHex: verification.actualHash,
        status: verification.isMatch ? 'match' : 'mismatch',
        byteLength: verification.fileSize,
        createdAt: verification.verifiedAt,
      });

      showToast(
        verification.isMatch ? 'Verification: MATCH' : 'Verification: MISMATCH',
        verification.isMatch ? 'success' : 'error'
      );
    } catch (err) {
      setStatus('error');
      setError(normalizeError(err));
    } finally {
      abortRef.current = null;
    }
  };

  const handleClear = () => {
    abortRef.current?.abort();
    setFile(null);
    setExpectedHash('');
    setStatus('idle');
    setResult(null);
    setProgress(null);
    setError(null);
  };

  const handleDownloadReport = () => {
    if (!result) return;
    const report = [
      'HashGuard Verification Report',
      `File: ${result.fileName}`,
      `Size: ${formatBytes(result.fileSize)} (${String(result.fileSize)} bytes)`,
      `Algorithm: ${result.algorithm}`,
      `Status: ${result.isMatch ? 'MATCH' : 'MISMATCH'}`,
      `Expected: ${result.expectedHash}`,
      `Actual: ${result.actualHash}`,
      `Verified: ${result.verifiedAt}`,
    ].join('\n');

    downloadTextFile(`${sanitizeFilename(result.fileName)}.verification-report.txt`, report);
    showToast('Report downloaded', 'info');
  };

  return (
    <div className="grid min-h-full divide-y divide-[#DEE2E6] lg:grid-cols-2 lg:divide-x lg:divide-y-0 dark:divide-[#262930]">
      {/* Left Pane: Input */}
      <section className="flex flex-col bg-white dark:bg-[#16181D]">
        <header className="border-b border-[#DEE2E6] px-6 py-3.5 dark:border-[#262930]">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#181A1F] dark:text-[#ECEEF2]">
            Verification Input
          </h2>
        </header>

        <div className="flex-1 space-y-5 p-6">
          <FileDropzone
            file={file}
            onFileSelect={(selected) => {
              setFile(selected);
              setResult(null);
              setError(null);
              setStatus('idle');
            }}
            label="File"
            disabled={status === 'processing'}
          />

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="expected-sha256-input"
                className="block text-[11px] font-medium uppercase tracking-wider text-[#5C636A] dark:text-[#9BA1A6]"
              >
                Expected SHA-256
              </label>
              {hasExpectedInput && (
                <Badge variant={isExpectedValid ? 'success' : 'danger'}>
                  {isExpectedValid ? 'Valid' : `${String(expectedTrimmed.length)} / 64`}
                </Badge>
              )}
            </div>
            <input
              id="expected-sha256-input"
              type="text"
              value={expectedHash}
              disabled={status === 'processing'}
              onChange={(event) => {
                setExpectedHash(event.target.value);
                if (error) setError(null);
                if (status === 'invalid-hash') setStatus('idle');
              }}
              placeholder="64-character hex digest..."
              className="w-full rounded-[2px] border border-[#DEE2E6] bg-[#F8F9FA] px-3 py-2.5 font-mono text-xs text-[#181A1F] placeholder:text-[#686E75] focus-visible:outline-2 focus-visible:outline-[#5C636A] dark:border-[#2E333D] dark:bg-[#0B0D10] dark:text-[#ECEEF2] dark:placeholder:text-[#686E75]"
            />
          </div>

          {status === 'processing' && progress && (
            <ProgressBar progress={progress} label="Hashing (SHA-256)" />
          )}

          <ErrorBanner error={error} />

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="primary"
              disabled={status === 'processing'}
              onClick={() => {
                void handleVerify();
              }}
            >
              <VerifyIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{status === 'processing' ? 'Verifying...' : 'Verify Integrity'}</span>
            </Button>

            {status === 'processing' && (
              <Button
                variant="danger"
                onClick={() => {
                  abortRef.current?.abort();
                }}
              >
                <CloseIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Cancel</span>
              </Button>
            )}

            <Button variant="secondary" disabled={status === 'processing'} onClick={handleClear}>
              <TrashIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear</span>
            </Button>
          </div>
        </div>
      </section>

      {/* Right Pane: Result */}
      <section className="flex flex-col bg-[#F8F9FA] dark:bg-[#0F1115]">
        <header className="flex items-center justify-between gap-3 border-b border-[#DEE2E6] px-6 py-3.5 dark:border-[#262930]">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#181A1F] dark:text-[#ECEEF2]">
            Result
          </h2>
          {result && (
            <Button variant="secondary" size="sm" onClick={handleDownloadReport}>
              <DownloadIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Report</span>
            </Button>
          )}
        </header>

        <div className="flex-1 p-6">
          {result ? (
            <div className="space-y-4">
              <div
                role="status"
                className={`rounded-[2px] border px-3.5 py-3 ${
                  result.isMatch
                    ? 'border-[#C8D8CE] bg-[#EFF4F1] text-[#345942] dark:border-[#2B3B32] dark:bg-[#161D1A] dark:text-[#7CA38A]'
                    : 'border-[#DFC4C6] bg-[#F7EFF0] text-[#7D3B3F] dark:border-[#442A2C] dark:bg-[#211617] dark:text-[#C27676]'
                }`}
              >
                <p className="font-mono text-xs font-semibold uppercase tracking-wider">
                  {result.isMatch ? 'MATCH — Verified' : 'MISMATCH — Hash Differs'}
                </p>
              </div>

              <div className="grid gap-3 text-xs sm:grid-cols-2">
                <div className="rounded-[2px] border border-[#DEE2E6] bg-white p-3 dark:border-[#262930] dark:bg-[#16181D]">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#686E75]">
                    File
                  </span>
                  <p className="mt-1 truncate font-mono text-[#181A1F] dark:text-[#ECEEF2]">
                    {result.fileName}
                  </p>
                </div>
                <div className="rounded-[2px] border border-[#DEE2E6] bg-white p-3 dark:border-[#262930] dark:bg-[#16181D]">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#686E75]">
                    Size
                  </span>
                  <p className="mt-1 font-mono text-[#181A1F] dark:text-[#ECEEF2]">
                    {formatBytes(result.fileSize)}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#686E75]">
                    Actual SHA-256
                  </span>
                  <CopyButton value={result.actualHash} label="Copy" />
                </div>
                <div className="overflow-x-auto rounded-[2px] border border-[#DEE2E6] bg-white p-3.5 dark:border-[#262930] dark:bg-[#16181D]">
                  <code className="break-all font-mono text-xs text-[#181A1F] dark:text-[#ECEEF2]">
                    {result.actualHash}
                  </code>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#686E75]">
                  Expected SHA-256
                </span>
                <div className="overflow-x-auto rounded-[2px] border border-[#DEE2E6] bg-white p-3.5 dark:border-[#262930] dark:bg-[#16181D]">
                  <code className="break-all font-mono text-xs text-[#181A1F] dark:text-[#ECEEF2]">
                    {result.expectedHash}
                  </code>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex h-full min-h-[240px] items-center justify-center rounded-[2px] border border-dashed border-[#DEE2E6] text-xs text-[#686E75] dark:border-[#262930]">
              {status === 'invalid-hash'
                ? 'Invalid SHA-256 format (64 hex characters required).'
                : 'No verification run yet.'}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
