import type { ReactNode } from 'react';

interface CardProps {
  readonly title?: string;
  readonly actions?: ReactNode;
  readonly children: ReactNode;
  readonly className?: string;
}

export function Card({ title, actions, children, className = '' }: CardProps) {
  return (
    <section
      className={`rounded-[2px] border border-[#DEE2E6] bg-white dark:border-[#262930] dark:bg-[#16181D] ${className}`}
    >
      {(title ?? actions) && (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DEE2E6] px-5 py-3 dark:border-[#262930]">
          {title && (
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#181A1F] dark:text-[#ECEEF2]">
              {title}
            </h2>
          )}
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}
