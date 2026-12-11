import { AboutPanel } from '@/features/about';
import { OverviewPanel } from '@/features/dashboard';
import { FileVerifierPanel } from '@/features/file-verifier';
import { HashComparisonPanel } from '@/features/hash-comparison';
import { HashGeneratorPanel } from '@/features/hash-generator';
import { HistoryPanel } from '@/features/history';
import type { NavSection } from '@/types';

interface AppRoutesProps {
  readonly activeSection: NavSection;
  readonly onNavigate: (section: NavSection) => void;
}

export function AppRoutes({ activeSection, onNavigate }: AppRoutesProps) {
  switch (activeSection) {
    case 'overview':
      return <OverviewPanel onNavigate={onNavigate} />;
    case 'generator':
      return <HashGeneratorPanel />;
    case 'verifier':
      return <FileVerifierPanel />;
    case 'comparison':
      return <HashComparisonPanel />;
    case 'history':
      return <HistoryPanel />;
    case 'about':
      return <AboutPanel />;
  }
}
