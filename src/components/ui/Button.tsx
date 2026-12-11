import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
type ButtonSize = 'sm' | 'md';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  readonly children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'border border-[#181A1F] bg-[#181A1F] text-[#F8F9FA] hover:bg-[#2B2F36] dark:border-[#ECEEF2] dark:bg-[#ECEEF2] dark:text-[#0F1115] dark:hover:bg-[#D4D8DF] disabled:opacity-40',
  secondary:
    'border border-[#DEE2E6] bg-white text-[#181A1F] hover:bg-[#F1F3F5] dark:border-[#2E323B] dark:bg-[#1C1F26] dark:text-[#ECEEF2] dark:hover:bg-[#262A33] disabled:opacity-40',
  danger:
    'border border-[#8F3D3D] bg-[#8F3D3D] text-[#F8F9FA] hover:bg-[#7A3232] dark:border-[#9E4747]/60 dark:bg-[#3A1E20] dark:text-[#DF9A9A] dark:hover:bg-[#4A2528] disabled:opacity-40',
  ghost:
    'border border-transparent text-[#5C636A] hover:bg-[#EAECEF] hover:text-[#181A1F] dark:text-[#9BA1A6] dark:hover:bg-[#1C1F26] dark:hover:text-[#ECEEF2] disabled:opacity-40',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-2.5 py-1.5 text-xs gap-1.5',
  md: 'px-3.5 py-2 text-xs font-medium gap-2',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex cursor-pointer items-center justify-center rounded-[2px] font-medium tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5C636A] dark:focus-visible:outline-[#9BA1A6] disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
