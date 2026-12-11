import type { ReactNode } from 'react';

type BadgeVariant = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

interface BadgeProps {
  readonly variant?: BadgeVariant;
  readonly children: ReactNode;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral:
    'border-[#DEE2E6] bg-[#F1F3F5] text-[#5C636A] dark:border-[#2E333D] dark:bg-[#1C1F26] dark:text-[#9BA1A6]',
  success:
    'border-[#C8D8CE] bg-[#EFF4F1] text-[#345942] dark:border-[#2B3B32] dark:bg-[#161D1A] dark:text-[#7CA38A]',
  warning:
    'border-[#DED3BC] bg-[#F6F2EA] text-[#735C2B] dark:border-[#3A3222] dark:bg-[#1E1B14] dark:text-[#B3985F]',
  danger:
    'border-[#DFC4C6] bg-[#F7EFF0] text-[#7D3B3F] dark:border-[#442A2C] dark:bg-[#211617] dark:text-[#C27676]',
  info: 'border-[#CBD5E0] bg-[#EDF2F7] text-[#3E556B] dark:border-[#2C3542] dark:bg-[#161B22] dark:text-[#829AB1]',
};

export function Badge({ variant = 'neutral', children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[2px] border px-2 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider ${VARIANT_CLASSES[variant]}`}
    >
      {children}
    </span>
  );
}
