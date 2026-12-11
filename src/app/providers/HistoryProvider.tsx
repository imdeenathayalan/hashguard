import type { ReactNode } from 'react';
import { useLocalHistory } from '@/hooks';
import { HistoryContext } from './contexts';

export function HistoryProvider({ children }: { readonly children: ReactNode }) {
  const history = useLocalHistory();
  return <HistoryContext.Provider value={history}>{children}</HistoryContext.Provider>;
}
