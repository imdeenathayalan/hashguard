import { useRef, useState } from 'react';
import { useHistoryContext, useToast } from '@/app/providers';
import { CloseIcon, DigestIcon, DownloadIcon, TrashIcon } from '@/components/icons';
import { ErrorBanner } from '@/components/shared';
import { Badge, Button, CopyButton, FileDropzone, ProgressBar } from '@/components/ui';
import { ALGORITHM_METADATA, DEFAULT_HASH_ALGORITHM, HASH_ALGORITHMS } from '@/constants';
import { hashFile, hashText } from '@/lib/crypto';
import {
  type AppError,
  downloadTextFile,
  formatBytes,
  normalizeError,
  sanitizeFilename,
} from '@/lib/utils';
import type { HashAlgorithm, HashProgress, HashResult } from '@/types';

type InputMode = 'text' | 'file';

export function HashGeneratorPanel() {
  const { addEntry } = useHistoryContext();
  const { showToast } = useToast();

  const [mode, setMode] = useState<InputMode>('text');
  const [algorithm, setAlgorithm] = useState<HashAlgorithm>(DEFAULT_HASH_ALGORITHM);
  const [textInput, setTextInput] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [result, setResult] = useState<HashResult | null>(null);
  const [resultLabel, setResultLabel] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState<HashProgress | null>(null);
  const [error, setError] = useState<AppError | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const algoMeta = ALGORITHM_METADATA[algorithm];

  const handleGenerate = async () => {
    setError(null);
    setResult(null);

    if (mode === 'text') {
      if (textInput.length === 0) {
        setError(
          normalizeError(
            new Error('Please enter text to hash.'),
            'INVALID_INPUT',
            'Please enter text to hash.'
          )
        );
        return;
      }

      setIsLoading(true);
      try {
        const computed = await hashText(textInput, algorithm);
        const label = `Text input (${formatBytes(computed.byteLength)})`;
        setResult(computed);
        setResultLabel(label);
        addEntry({
          id: `${String(Date.now())}-${Math.random().toString(36).slice(2, 8)}`,
          kind: 'text-hash',
          algorithm,
          label,
          digestHex: computed.digestHex,
          status: 'generated',
          byteLength: computed.byteLength,
          createdAt: computed.createdAt,
        });
        showToast(`${algorithm} digest generated`, 'success');
      } catch (err) {
        setError(normalizeError(err));
      } finally {
        setIsLoading(false);
      }
      return;
    }

    if (!selectedFile) {
      setError(
        normalizeError(
          new Error('Please select a file to hash.'),
          'INVALID_INPUT',
          'Please select a file to hash.'
        )
      );
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setIsLoading(true);
    setProgress({ bytesProcessed: 0, totalBytes: selectedFile.size, percentage: 0 });

    try {
      const computed = await hashFile(selectedFile, algorithm, {
        signal: controller.signal,
        onProgress: setProgress,
      });
      const safeName = sanitizeFilename(selectedFile.name);
      setResult(computed);
      setResultLabel(safeName);
      addEntry({
        id: `${String(Date.now())}-${Math.random().toString(36).slice(2, 8)}`,
        kind: 'file-hash',
        algorithm,
        label: safeName,
        digestHex: computed.digestHex,
        status: 'generated',
        byteLength: computed.byteLength,
        createdAt: computed.createdAt,
      });
      showToast(`${algorithm} file digest generated`, 'success');
    } catch (err) {
      setError(normalizeError(err));
    } finally {
      abortRef.current = null;
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    abortRef.current?.abort();
  };

  const handleClear = () => {
    abortRef.current?.abort();
    setTextInput('');
    setSelectedFile(null);
    setResult(null);
    setResultLabel('');
    setProgress(null);
    setError(null);
  };

  const handleDownloadResult = () => {
    if (!result) return;
    const content = [
      `Algorithm: ${result.algorithm}`,
      `Source: ${resultLabel}`,
      `Size: ${formatBytes(result.byteLength)} (${String(result.byteLength)} bytes)`,
      `Digest: ${result.digestHex}`,
      `Generated: ${result.createdAt}`,
    ].join('\n');

    downloadTextFile(`${resultLabel}.${result.algorithm.toLowerCase()}.txt`, content);
    showToast('Checksum downloaded', 'info');
  };

  return (
    <div className="grid min-h-full divide-y divide-[#DEE2E6] lg:grid-cols-2 lg:divide-x lg:divide-y-0 dark:divide-[#262930]">
      {/* Left Pane: Input */}
      <section className="flex flex-col bg-white dark:bg-[#16181D]">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DEE2E6] px-6 py-3.5 dark:border-[#262930]">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#181A1F] dark:text-[#ECEEF2]">
            Input
          </h2>
          <div className="flex items-center gap-2">
            <label
              htmlFor="generator-algorithm"
              className="text-[11px] font-medium uppercase tracking-wider text-[#5C636A] dark:text-[#9BA1A6]"
            >
              Algorithm
            </label>
            <select
              id="generator-algorithm"
              value={algorithm}
              disabled={isLoading}
              onChange={(event) => {
                setAlgorithm(event.target.value as HashAlgorithm);
              }}
              className="rounded-[2px] border border-[#DEE2E6] bg-[#F8F9FA] px-2.5 py-1 font-mono text-xs text-[#181A1F] focus-visible:outline-2 focus-visible:outline-[#5C636A] dark:border-[#2E333D] dark:bg-[#0B0D10] dark:text-[#ECEEF2]"
            >
              {HASH_ALGORITHMS.map((algo) => (
                <option key={algo} value={algo}>
                  {algo} ({ALGORITHM_METADATA[algo].bitLength}-bit)
                </option>
              ))}
            </select>
          </div>
        </header>

        <div className="flex flex-1 flex-col gap-5 p-6">
          <div
            role="tablist"
            aria-label="Hash input mode"
            className="flex gap-6 border-b border-[#DEE2E6] dark:border-[#262930]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'text'}
              onClick={() => {
                setMode('text');
                setError(null);
              }}
              className={`-mb-px cursor-pointer border-b-2 pb-2.5 text-xs font-medium transition-colors ${
                mode === 'text'
                  ? 'border-[#181A1F] text-[#181A1F] dark:border-[#ECEEF2] dark:text-[#ECEEF2]'
                  : 'border-transparent text-[#5C636A] hover:text-[#181A1F] dark:text-[#9BA1A6] dark:hover:text-[#ECEEF2]'
              }`}
            >
              Text Input
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'file'}
              onClick={() => {
                setMode('file');
                setError(null);
              }}
              className={`-mb-px cursor-pointer border-b-2 pb-2.5 text-xs font-medium transition-colors ${
                mode === 'file'
                  ? 'border-[#181A1F] text-[#181A1F] dark:border-[#ECEEF2] dark:text-[#ECEEF2]'
                  : 'border-transparent text-[#5C636A] hover:text-[#181A1F] dark:text-[#9BA1A6] dark:hover:text-[#ECEEF2]'
              }`}
            >
              File Upload
            </button>
          </div>

          {algoMeta.warning && (
            <div
              role="note"
              className="rounded-[2px] border border-[#DED3BC] bg-[#F6F2EA] px-3.5 py-2.5 text-xs text-[#735C2B] dark:border-[#3A3222] dark:bg-[#1E1B14] dark:text-[#B3985F]"
            >
              {algoMeta.warning}
            </div>
          )}

          {mode === 'text' ? (
            <div className="flex flex-1 flex-col space-y-1.5">
              <label
                htmlFor="hash-text-input"
                className="block text-[11px] font-medium uppercase tracking-wider text-[#5C636A] dark:text-[#9BA1A6]"
              >
                Input Text (UTF-8)
              </label>
              <textarea
                id="hash-text-input"
                value={textInput}
                disabled={isLoading}
                onChange={(event) => {
                  setTextInput(event.target.value);
                  if (error) setError(null);
                }}
                placeholder="Enter text..."
                className="min-h-[240px] flex-1 resize-none rounded-[2px] border border-[#DEE2E6] bg-[#F8F9FA] p-3.5 font-mono text-xs text-[#181A1F] placeholder:text-[#686E75] focus-visible:outline-2 focus-visible:outline-[#5C636A] dark:border-[#2E333D] dark:bg-[#0B0D10] dark:text-[#ECEEF2] dark:placeholder:text-[#686E75]"
              />
            </div>
          ) : (
            <FileDropzone
              file={selectedFile}
              onFileSelect={(file) => {
                setSelectedFile(file);
                setError(null);
                setProgress(null);
              }}
              label="Target File"
              disabled={isLoading}
            />
          )}

          {isLoading && progress && mode === 'file' && (
            <ProgressBar progress={progress} label={`Hashing (${algorithm})`} />
          )}

          <ErrorBanner error={error} />

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <Button
              variant="primary"
              disabled={isLoading}
              onClick={() => {
                void handleGenerate();
              }}
            >
              <DigestIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isLoading ? 'Computing...' : `Generate ${algorithm}`}</span>
            </Button>

            {isLoading && mode === 'file' && (
              <Button variant="danger" onClick={handleCancel}>
                <CloseIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Cancel</span>
              </Button>
            )}

            <Button variant="secondary" disabled={isLoading} onClick={handleClear}>
              <TrashIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear</span>
            </Button>
          </div>
        </div>
      </section>

      {/* Right Pane: Output */}
      <section className="flex flex-col bg-[#F8F9FA] dark:bg-[#0F1115]">
        <header className="flex items-center justify-between gap-3 border-b border-[#DEE2E6] px-6 py-3.5 dark:border-[#262930]">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#181A1F] dark:text-[#ECEEF2]">
            Digest Output
          </h2>
          {result && (
            <div className="flex items-center gap-2">
              <CopyButton value={result.digestHex} label="Copy" />
              <Button variant="secondary" size="sm" onClick={handleDownloadResult}>
                <DownloadIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download</span>
              </Button>
            </div>
          )}
        </header>

        <div className="flex-1 p-6">
          {result ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={algoMeta.securityLevel === 'recommended' ? 'success' : 'warning'}>
                  {result.algorithm}
                </Badge>
                <Badge variant="neutral">{formatBytes(result.byteLength)}</Badge>
                <Badge variant="neutral">{result.durationMs.toFixed(1)} ms</Badge>
              </div>

              <div className="space-y-1.5">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#686E75]">
                  Source
                </span>
                <p className="truncate font-mono text-xs text-[#181A1F] dark:text-[#ECEEF2]">
                  {resultLabel}
                </p>
              </div>

              <div className="space-y-1.5">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#686E75]">
                  Hex Digest
                </span>
                <div className="overflow-x-auto rounded-[2px] border border-[#DEE2E6] bg-white p-4 dark:border-[#262930] dark:bg-[#16181D]">
                  <code className="break-all font-mono text-xs leading-relaxed text-[#181A1F] dark:text-[#ECEEF2]">
                    {result.digestHex}
                  </code>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex h-full min-h-[240px] items-center justify-center rounded-[2px] border border-dashed border-[#DEE2E6] text-xs text-[#686E75] dark:border-[#262930]">
              No digest generated yet.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
