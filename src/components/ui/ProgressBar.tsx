import type { HashProgress } from '@/types';

interface ProgressBarProps {
  readonly progress: HashProgress;
  readonly label?: string;
}

export function ProgressBar({ progress, label = 'Processing' }: ProgressBarProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs text-[#5C636A] dark:text-[#9BA1A6]">
        <span>{label}</span>
        <span className="font-mono">{progress.percentage}%</span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress.percentage}
        className="h-1 w-full overflow-hidden bg-[#E9ECEF] dark:bg-[#262930]"
      >
        <div
          className="h-full bg-[#181A1F] transition-all duration-150 dark:bg-[#ECEEF2]"
          style={{ width: `${String(progress.percentage)}%` }}
        />
      </div>
    </div>
  );
}
