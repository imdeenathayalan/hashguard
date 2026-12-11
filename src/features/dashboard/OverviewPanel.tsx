import { useHistoryContext } from '@/app/providers';
import {
  ArrowUpRightIcon,
  CompareIcon,
  DigestIcon,
  HistoryIcon,
  VerifyIcon,
} from '@/components/icons';
import { ErrorBanner } from '@/components/shared';
import { Badge, Button } from '@/components/ui';
import { ALGORITHM_METADATA, HASH_ALGORITHMS } from '@/constants';
import { isWebCryptoAvailable } from '@/lib/crypto';
import { formatTimestamp } from '@/lib/utils';
import type { NavSection } from '@/types';

interface OverviewPanelProps {
  readonly onNavigate: (section: NavSection) => void;
}

export function OverviewPanel({ onNavigate }: OverviewPanelProps) {
  const { entries, error } = useHistoryContext();
  const cryptoReady = isWebCryptoAvailable();

  const totalHashesGenerated = entries.filter(
    (e) => e.kind === 'text-hash' || e.kind === 'file-hash'
  ).length;
  const filesVerified = entries.filter((e) => e.kind === 'file-verify').length;
  const recentEntries = entries.slice(0, 12);

  return (
    <div className="flex min-h-full flex-col">
      {error && (
        <div className="border-b border-[#DEE2E6] p-4 dark:border-[#262930]">
          <ErrorBanner error={error} />
        </div>
      )}

      {/* Full-Bleed 4-Column Metric Strip */}
      <div className="grid grid-cols-2 divide-y divide-[#DEE2E6] border-b border-[#DEE2E6] bg-white lg:grid-cols-4 lg:divide-x lg:divide-y-0 dark:divide-[#262930] dark:border-[#262930] dark:bg-[#16181D]">
        <div className="px-6 py-4">
          <span className="text-[11px] font-medium uppercase tracking-wider text-[#5C636A] dark:text-[#9BA1A6]">
            Hashes Generated
          </span>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#181A1F] dark:text-[#ECEEF2]">
            {totalHashesGenerated}
          </p>
        </div>

        <div className="px-6 py-4">
          <span className="text-[11px] font-medium uppercase tracking-wider text-[#5C636A] dark:text-[#9BA1A6]">
            Files Verified
          </span>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#181A1F] dark:text-[#ECEEF2]">
            {filesVerified}
          </p>
        </div>

        <div className="px-6 py-4">
          <span className="text-[11px] font-medium uppercase tracking-wider text-[#5C636A] dark:text-[#9BA1A6]">
            Algorithms
          </span>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#181A1F] dark:text-[#ECEEF2]">
            {HASH_ALGORITHMS.length}
          </p>
        </div>

        <div className="px-6 py-4">
          <span className="text-[11px] font-medium uppercase tracking-wider text-[#5C636A] dark:text-[#9BA1A6]">
            Web Crypto
          </span>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#181A1F] dark:text-[#ECEEF2]">
            {cryptoReady ? 'Ready' : 'Unavailable'}
          </p>
        </div>
      </div>

      {/* Full-Bleed Split Workspace */}
      <div className="grid flex-1 divide-y divide-[#DEE2E6] lg:grid-cols-12 lg:divide-x lg:divide-y-0 dark:divide-[#262930]">
        {/* Left Pane: Quick Actions + Algorithms */}
        <div className="flex flex-col divide-y divide-[#DEE2E6] lg:col-span-7 dark:divide-[#262930]">
          <section className="p-6">
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#5C636A] dark:text-[#9BA1A6]">
              Quick Actions
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <button
                type="button"
                onClick={() => {
                  onNavigate('generator');
                }}
                className="group flex cursor-pointer items-center justify-between rounded-[2px] border border-[#DEE2E6] bg-white px-3.5 py-3 text-left transition-colors hover:border-[#5C636A] focus-visible:outline-2 focus-visible:outline-[#5C636A] dark:border-[#262930] dark:bg-[#16181D] dark:hover:border-[#4B5260]"
              >
                <div className="flex items-center gap-2.5">
                  <DigestIcon
                    className="h-4 w-4 text-[#5C636A] dark:text-[#9BA1A6]"
                    aria-hidden="true"
                  />
                  <span className="text-xs font-medium text-[#181A1F] dark:text-[#ECEEF2]">
                    Generate
                  </span>
                </div>
                <ArrowUpRightIcon
                  className="h-3.5 w-3.5 text-[#686E75] group-hover:text-[#181A1F] dark:group-hover:text-[#ECEEF2]"
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={() => {
                  onNavigate('verifier');
                }}
                className="group flex cursor-pointer items-center justify-between rounded-[2px] border border-[#DEE2E6] bg-white px-3.5 py-3 text-left transition-colors hover:border-[#5C636A] focus-visible:outline-2 focus-visible:outline-[#5C636A] dark:border-[#262930] dark:bg-[#16181D] dark:hover:border-[#4B5260]"
              >
                <div className="flex items-center gap-2.5">
                  <VerifyIcon
                    className="h-4 w-4 text-[#5C636A] dark:text-[#9BA1A6]"
                    aria-hidden="true"
                  />
                  <span className="text-xs font-medium text-[#181A1F] dark:text-[#ECEEF2]">
                    Verify
                  </span>
                </div>
                <ArrowUpRightIcon
                  className="h-3.5 w-3.5 text-[#686E75] group-hover:text-[#181A1F] dark:group-hover:text-[#ECEEF2]"
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={() => {
                  onNavigate('comparison');
                }}
                className="group flex cursor-pointer items-center justify-between rounded-[2px] border border-[#DEE2E6] bg-white px-3.5 py-3 text-left transition-colors hover:border-[#5C636A] focus-visible:outline-2 focus-visible:outline-[#5C636A] dark:border-[#262930] dark:bg-[#16181D] dark:hover:border-[#4B5260]"
              >
                <div className="flex items-center gap-2.5">
                  <CompareIcon
                    className="h-4 w-4 text-[#5C636A] dark:text-[#9BA1A6]"
                    aria-hidden="true"
                  />
                  <span className="text-xs font-medium text-[#181A1F] dark:text-[#ECEEF2]">
                    Compare
                  </span>
                </div>
                <ArrowUpRightIcon
                  className="h-3.5 w-3.5 text-[#686E75] group-hover:text-[#181A1F] dark:group-hover:text-[#ECEEF2]"
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={() => {
                  onNavigate('history');
                }}
                className="group flex cursor-pointer items-center justify-between rounded-[2px] border border-[#DEE2E6] bg-white px-3.5 py-3 text-left transition-colors hover:border-[#5C636A] focus-visible:outline-2 focus-visible:outline-[#5C636A] dark:border-[#262930] dark:bg-[#16181D] dark:hover:border-[#4B5260]"
              >
                <div className="flex items-center gap-2.5">
                  <HistoryIcon
                    className="h-4 w-4 text-[#5C636A] dark:text-[#9BA1A6]"
                    aria-hidden="true"
                  />
                  <span className="text-xs font-medium text-[#181A1F] dark:text-[#ECEEF2]">
                    History
                  </span>
                </div>
                <ArrowUpRightIcon
                  className="h-3.5 w-3.5 text-[#686E75] group-hover:text-[#181A1F] dark:group-hover:text-[#ECEEF2]"
                  aria-hidden="true"
                />
              </button>
            </div>
          </section>

          <section className="flex-1 p-6">
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#5C636A] dark:text-[#9BA1A6]">
              Algorithms
            </h2>
            <div className="overflow-x-auto border border-[#DEE2E6] bg-white dark:border-[#262930] dark:bg-[#16181D]">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#DEE2E6] bg-[#F8F9FA] font-mono text-[11px] uppercase tracking-wider text-[#5C636A] dark:border-[#262930] dark:bg-[#0B0D10] dark:text-[#9BA1A6]">
                    <th className="px-4 py-2.5 font-medium">Algorithm</th>
                    <th className="px-4 py-2.5 font-medium">Bits</th>
                    <th className="px-4 py-2.5 font-medium">Engine</th>
                    <th className="px-4 py-2.5 text-right font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DEE2E6] dark:divide-[#262930]">
                  {HASH_ALGORITHMS.map((algo) => {
                    const meta = ALGORITHM_METADATA[algo];
                    return (
                      <tr key={algo}>
                        <td className="px-4 py-3 font-mono font-medium text-[#181A1F] dark:text-[#ECEEF2]">
                          {meta.label}
                        </td>
                        <td className="px-4 py-3 font-mono text-[#5C636A] dark:text-[#9BA1A6]">
                          {meta.bitLength}
                        </td>
                        <td className="px-4 py-3 font-mono text-[#5C636A] dark:text-[#9BA1A6]">
                          {meta.engine}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Badge
                            variant={meta.securityLevel === 'recommended' ? 'success' : 'warning'}
                          >
                            {meta.securityLevel === 'recommended' ? 'Recommended' : 'Legacy'}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Right Pane: Environment + Recent Activity */}
        <div className="flex flex-col divide-y divide-[#DEE2E6] lg:col-span-5 dark:divide-[#262930]">
          <section className="p-6">
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#5C636A] dark:text-[#9BA1A6]">
              Environment
            </h2>
            <dl className="divide-y divide-[#DEE2E6] border border-[#DEE2E6] bg-white text-xs dark:divide-[#262930] dark:border-[#262930] dark:bg-[#16181D]">
              <div className="flex items-center justify-between px-4 py-2.5">
                <dt className="text-[#5C636A] dark:text-[#9BA1A6]">Web Crypto API</dt>
                <dd>
                  <Badge variant={cryptoReady ? 'success' : 'danger'}>
                    {cryptoReady ? 'Available' : 'Unavailable'}
                  </Badge>
                </dd>
              </div>
              <div className="flex items-center justify-between px-4 py-2.5">
                <dt className="text-[#5C636A] dark:text-[#9BA1A6]">Streaming</dt>
                <dd>
                  <Badge variant="neutral">hash-wasm</Badge>
                </dd>
              </div>
              <div className="flex items-center justify-between px-4 py-2.5">
                <dt className="text-[#5C636A] dark:text-[#9BA1A6]">LocalStorage</dt>
                <dd>
                  <Badge variant={error ? 'warning' : 'success'}>
                    {error ? 'Error' : 'Connected'}
                  </Badge>
                </dd>
              </div>
              <div className="flex items-center justify-between px-4 py-2.5">
                <dt className="text-[#5C636A] dark:text-[#9BA1A6]">Mode</dt>
                <dd>
                  <Badge variant="neutral">Local</Badge>
                </dd>
              </div>
            </dl>
          </section>

          <section className="flex-1 p-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#5C636A] dark:text-[#9BA1A6]">
                Recent Activity
              </h2>
              {entries.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    onNavigate('history');
                  }}
                >
                  View all
                </Button>
              )}
            </div>

            {recentEntries.length === 0 ? (
              <div className="border border-dashed border-[#DEE2E6] p-8 text-center text-xs text-[#686E75] dark:border-[#262930]">
                No records yet.
              </div>
            ) : (
              <div className="overflow-x-auto border border-[#DEE2E6] bg-white dark:border-[#262930] dark:bg-[#16181D]">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#DEE2E6] bg-[#F8F9FA] font-mono text-[11px] uppercase tracking-wider text-[#5C636A] dark:border-[#262930] dark:bg-[#0B0D10] dark:text-[#9BA1A6]">
                      <th className="px-3.5 py-2 font-medium">Target</th>
                      <th className="px-3.5 py-2 font-medium">Algo</th>
                      <th className="px-3.5 py-2 text-right font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DEE2E6] dark:divide-[#262930]">
                    {recentEntries.map((entry) => (
                      <tr key={entry.id}>
                        <td className="max-w-[180px] px-3.5 py-2.5">
                          <p className="truncate font-medium text-[#181A1F] dark:text-[#ECEEF2]">
                            {entry.label}
                          </p>
                          <p className="font-mono text-[10px] text-[#686E75]">
                            {formatTimestamp(entry.createdAt)}
                          </p>
                        </td>
                        <td className="px-3.5 py-2.5 font-mono text-[#5C636A] dark:text-[#9BA1A6]">
                          {entry.algorithm}
                        </td>
                        <td className="px-3.5 py-2.5 text-right">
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
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
