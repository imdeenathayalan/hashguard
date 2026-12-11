import { useState, type ReactNode } from 'react';
import type { NavSection } from '@/types';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

interface AppShellProps {
  readonly activeSection: NavSection;
  readonly onSelectSection: (section: NavSection) => void;
  readonly children: ReactNode;
}

export function AppShell({ activeSection, onSelectSection, children }: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#F8F9FA] text-[#181A1F] lg:h-screen lg:overflow-hidden dark:bg-[#0F1115] dark:text-[#ECEEF2]">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={onSelectSection}
        mobileOpen={mobileOpen}
        onCloseMobile={() => {
          setMobileOpen(false);
        }}
      />

      <div className="flex min-w-0 flex-1 flex-col lg:h-screen lg:overflow-hidden">
        <Header
          activeSection={activeSection}
          onOpenMobileMenu={() => {
            setMobileOpen(true);
          }}
        />
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
