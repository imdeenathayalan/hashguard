export const STORAGE_KEYS = {
  HISTORY: 'hashguard.history.v1',
  THEME: 'hashguard.theme.v1',
} as const;

const parsedMaxHistory = Number(import.meta.env.VITE_MAX_HISTORY_ITEMS);

export const MAX_HISTORY_ITEMS =
  Number.isFinite(parsedMaxHistory) && parsedMaxHistory > 0 ? Math.floor(parsedMaxHistory) : 100;
