import type { ReactNode } from 'react';
import { ErrorBoundary } from '@/components/shared';
import { HistoryProvider } from './HistoryProvider';
import { ThemeProvider } from './ThemeProvider';
import { ToastProvider } from './ToastProvider';

interface AppProvidersProps {
  readonly children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <ToastProvider>
          <HistoryProvider>{children}</HistoryProvider>
        </ToastProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
