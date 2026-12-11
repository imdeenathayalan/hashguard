import type { AppError } from '@/lib/utils';

interface ErrorBannerProps {
  readonly error: AppError | null;
}

export function ErrorBanner({ error }: ErrorBannerProps) {
  if (!error) {
    return null;
  }

  return (
    <div
      role="alert"
      className="rounded-[2px] border border-[#DFC4C6] bg-[#F7EFF0] px-3.5 py-2.5 text-xs text-[#7D3B3F] dark:border-[#442A2C] dark:bg-[#211617] dark:text-[#C27676]"
    >
      <span className="font-mono font-semibold uppercase">[{error.code}]</span>{' '}
      <span>{error.message}</span>
    </div>
  );
}
