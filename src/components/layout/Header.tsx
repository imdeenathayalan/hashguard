import { useTheme } from '@/app/providers';
import { MenuIcon, MoonIcon, SunIcon } from '@/components/icons';
import { isWebCryptoAvailable } from '@/lib/crypto';
import type { NavSection } from '@/types';
import { NAV_ITEMS } from './Sidebar';

interface HeaderProps {
  readonly activeSection: NavSection;
  readonly onOpenMobileMenu: () => void;
}

export function Header({ activeSection, onOpenMobileMenu }: HeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const cryptoReady = isWebCryptoAvailable();
  const currentItem = NAV_ITEMS.find((item) => item.id === activeSection);

  return (
    <header className="sticky top-0 z-30 flex h-12 shrink-0 items-center justify-between border-b border-[#DEE2E6] bg-white px-6 dark:border-[#262930] dark:bg-[#16181D]">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="rounded-[2px] p-1 text-[#5C636A] hover:bg-[#F1F3F5] focus-visible:outline-2 focus-visible:outline-[#5C636A] lg:hidden dark:text-[#9BA1A6] dark:hover:bg-[#1C1F26]"
        >
          <MenuIcon className="h-4 w-4" aria-hidden="true" />
        </button>
        <h1 className="text-sm font-semibold tracking-tight text-[#181A1F] dark:text-[#ECEEF2]">
          {currentItem?.label ?? 'HashGuard'}
        </h1>
      </div>

      <div className="flex items-center gap-2.5">
        <span className="inline-flex items-center gap-2 rounded-[2px] border border-[#DEE2E6] bg-[#F8F9FA] px-2.5 py-1 font-mono text-[11px] text-[#5C636A] dark:border-[#2E333D] dark:bg-[#0F1115] dark:text-[#9BA1A6]">
          <span
            className={`inline-block h-1.5 w-1.5 ${cryptoReady ? 'bg-[#5A8F73]' : 'bg-[#A68A4B]'}`}
            aria-hidden="true"
          />
          {cryptoReady ? 'Web Crypto Ready' : 'Web Crypto Unavailable'}
        </span>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          className="rounded-[2px] border border-[#DEE2E6] bg-[#F8F9FA] p-1.5 text-[#5C636A] hover:bg-[#EAECEF] hover:text-[#181A1F] focus-visible:outline-2 focus-visible:outline-[#5C636A] dark:border-[#2E333D] dark:bg-[#0F1115] dark:text-[#9BA1A6] dark:hover:bg-[#1C1F26] dark:hover:text-[#ECEEF2]"
        >
          {theme === 'dark' ? (
            <SunIcon className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <MoonIcon className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </div>
    </header>
  );
}
