import type { ComponentType, SVGProps } from 'react';
import {
  BrandMarkIcon,
  CloseIcon,
  CompareIcon,
  DigestIcon,
  HistoryIcon,
  InfoIcon,
  OverviewIcon,
  VerifyIcon,
} from '@/components/icons';
import type { NavSection } from '@/types';

export interface NavItem {
  readonly id: NavSection;
  readonly label: string;
  readonly icon: ComponentType<SVGProps<SVGSVGElement>>;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { id: 'overview', label: 'Overview', icon: OverviewIcon },
  { id: 'generator', label: 'Hash Generator', icon: DigestIcon },
  { id: 'verifier', label: 'File Verifier', icon: VerifyIcon },
  { id: 'comparison', label: 'Hash Comparison', icon: CompareIcon },
  { id: 'history', label: 'History', icon: HistoryIcon },
  { id: 'about', label: 'About', icon: InfoIcon },
] as const;

interface SidebarProps {
  readonly activeSection: NavSection;
  readonly onSelectSection: (section: NavSection) => void;
  readonly mobileOpen: boolean;
  readonly onCloseMobile: () => void;
}

export function Sidebar({
  activeSection,
  onSelectSection,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const handleSelect = (section: NavSection) => {
    onSelectSection(section);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex h-12 items-center justify-between border-b border-[#DEE2E6] px-4 dark:border-[#262930]">
          <div className="flex items-center gap-2.5">
            <BrandMarkIcon
              className="h-5 w-5 text-[#181A1F] dark:text-[#ECEEF2]"
              aria-hidden="true"
            />
            <span className="text-sm font-semibold tracking-tight text-[#181A1F] dark:text-[#ECEEF2]">
              HashGuard
            </span>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-[2px] p-1 text-[#5C636A] hover:bg-[#F1F3F5] lg:hidden dark:text-[#9BA1A6] dark:hover:bg-[#1C1F26]"
          >
            <CloseIcon className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Primary navigation" className="space-y-0.5 px-2 py-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  handleSelect(item.id);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`flex w-full cursor-pointer items-center gap-2.5 border-l-2 px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#5C636A] dark:focus-visible:outline-[#9BA1A6] ${
                  isActive
                    ? 'border-[#181A1F] bg-[#F1F3F5] text-[#181A1F] dark:border-[#ECEEF2] dark:bg-[#1C1F26] dark:text-[#ECEEF2]'
                    : 'border-transparent text-[#5C636A] hover:bg-[#F1F3F5]/60 hover:text-[#181A1F] dark:text-[#9BA1A6] dark:hover:bg-[#1C1F26]/60 dark:hover:text-[#ECEEF2]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-[#DEE2E6] px-4 py-3 dark:border-[#262930]">
        <p className="font-mono text-[11px] text-[#686E75]">Local Execution</p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-56 shrink-0 border-r border-[#DEE2E6] bg-white lg:block dark:border-[#262930] dark:bg-[#16181D]">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="fixed inset-0 bg-black/65" onClick={onCloseMobile} aria-hidden="true" />
          <aside className="relative z-50 w-60 border-r border-[#DEE2E6] bg-white dark:border-[#262930] dark:bg-[#16181D]">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
