import { Badge } from '@/components/ui';
import { ALGORITHM_METADATA, HASH_ALGORITHMS } from '@/constants';

export function AboutPanel() {
  return (
    <div className="flex min-h-full flex-col divide-y divide-[#DEE2E6] dark:divide-[#262930]">
      <section className="bg-white dark:bg-[#16181D]">
        <header className="border-b border-[#DEE2E6] px-6 py-3.5 dark:border-[#262930]">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#181A1F] dark:text-[#ECEEF2]">
            Architecture
          </h2>
        </header>
        <div className="grid divide-y divide-[#DEE2E6] md:grid-cols-3 md:divide-x md:divide-y-0 dark:divide-[#262930]">
          <div className="p-6">
            <h3 className="text-xs font-semibold text-[#181A1F] dark:text-[#ECEEF2]">
              Local Execution
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#5C636A] dark:text-[#9BA1A6]">
              Digests are computed in browser memory via Web Crypto API and WebAssembly.
            </p>
          </div>

          <div className="p-6">
            <h3 className="text-xs font-semibold text-[#181A1F] dark:text-[#ECEEF2]">
              History Policy
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#5C636A] dark:text-[#9BA1A6]">
              Raw text inputs and file contents are never stored in LocalStorage.
            </p>
          </div>

          <div className="p-6">
            <h3 className="text-xs font-semibold text-[#181A1F] dark:text-[#ECEEF2]">
              Chunked Streaming
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#5C636A] dark:text-[#9BA1A6]">
              Files over 4 MiB stream in 2 MiB chunks via hash-wasm.
            </p>
          </div>
        </div>
      </section>

      <section className="flex-1 bg-[#F8F9FA] dark:bg-[#0F1115]">
        <header className="border-b border-[#DEE2E6] bg-white px-6 py-3.5 dark:border-[#262930] dark:bg-[#16181D]">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#181A1F] dark:text-[#ECEEF2]">
            Algorithm Policy
          </h2>
        </header>
        <div className="divide-y divide-[#DEE2E6] bg-white dark:divide-[#262930] dark:bg-[#16181D]">
          {HASH_ALGORITHMS.map((algo) => {
            const meta = ALGORITHM_METADATA[algo];
            return (
              <div key={algo} className="px-6 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-xs font-semibold text-[#181A1F] dark:text-[#ECEEF2]">
                      {meta.label}
                    </span>
                    <Badge variant="neutral">{meta.engine}</Badge>
                    <span className="font-mono text-[11px] text-[#686E75]">
                      {meta.bitLength}-bit
                    </span>
                  </div>
                  <Badge variant={meta.securityLevel === 'recommended' ? 'success' : 'warning'}>
                    {meta.securityLevel === 'recommended' ? 'Recommended' : 'Legacy'}
                  </Badge>
                </div>
                {meta.warning && (
                  <p className="mt-2.5 rounded-[2px] border border-[#DED3BC] bg-[#F6F2EA] px-3 py-2 text-xs text-[#735C2B] dark:border-[#3A3222] dark:bg-[#1E1B14] dark:text-[#B3985F]">
                    {meta.warning}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
