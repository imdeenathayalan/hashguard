import { createContext, useContext } from 'react';
import type { AppError } from '@/lib/utils';
import type { HistoryEntry } from '@/types';

export type Theme = 'dark' | 'light';

export interface ThemeContextValue {
  readonly theme: Theme;
  readonly toggleTheme: () => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}

export type ToastType = 'success' | 'error' | 'info';

export interface ToastContextValue {
  readonly showToast: (message: string, type?: ToastType) => void;
}

export const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}

export interface HistoryContextValue {
  readonly entries: readonly HistoryEntry[];
  readonly error: AppError | null;
  readonly addEntry: (entry: HistoryEntry) => void;
  readonly removeEntry: (id: string) => void;
  readonly clearAll: () => void;
  readonly refresh: () => void;
}

export const HistoryContext = createContext<HistoryContextValue | null>(null);

export function useHistoryContext(): HistoryContextValue {
  const ctx = useContext(HistoryContext);
  if (!ctx) {
    throw new Error('useHistoryContext must be used within a HistoryProvider');
  }
  return ctx;
}
