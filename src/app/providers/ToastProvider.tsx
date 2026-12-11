import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { CloseIcon } from '@/components/icons';
import { ToastContext, type ToastType } from './contexts';

interface ToastItem {
  readonly id: string;
  readonly type: ToastType;
  readonly message: string;
}

export function ToastProvider({ children }: { readonly children: ReactNode }) {
  const [toasts, setToasts] = useState<readonly ToastItem[]>([]);
  const timersRef = useRef<Map<string, number>>(new Map());

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastType = 'info') => {
      const id = `${String(Date.now())}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
      const timer = window.setTimeout(() => {
        dismissToast(id);
      }, 3000);
      timersRef.current.set(id, timer);
    },
    [dismissToast]
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => {
        window.clearTimeout(timer);
      });
      timers.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-xs flex-col gap-2"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-center justify-between gap-3 rounded-[2px] border bg-white px-3.5 py-2.5 text-xs dark:bg-[#16181D] ${
              toast.type === 'success'
                ? 'border-[#C8D8CE] text-[#345942] dark:border-[#2B3B32] dark:text-[#7CA38A]'
                : toast.type === 'error'
                  ? 'border-[#DFC4C6] text-[#7D3B3F] dark:border-[#442A2C] dark:text-[#C27676]'
                  : 'border-[#DEE2E6] text-[#181A1F] dark:border-[#2E333D] dark:text-[#ECEEF2]'
            }`}
          >
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => {
                dismissToast(toast.id);
              }}
              aria-label="Dismiss notification"
              className="rounded-[2px] p-1 text-[#686E75] hover:text-[#181A1F] dark:hover:text-[#ECEEF2]"
            >
              <CloseIcon className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
