import { useEffect, type ReactNode } from 'react';
import { CloseIcon } from '@/components/icons';

interface ModalProps {
  readonly isOpen: boolean;
  readonly title: string;
  readonly onClose: () => void;
  readonly children: ReactNode;
}

export function Modal({ isOpen, title, onClose, children }: ModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-[2px] border border-[#DEE2E6] bg-white dark:border-[#2E333D] dark:bg-[#16181D]"
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#DEE2E6] px-5 py-3.5 dark:border-[#262930]">
          <h3 id="modal-title" className="text-sm font-semibold text-[#181A1F] dark:text-[#ECEEF2]">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-[2px] p-1 text-[#5C636A] hover:bg-[#F1F3F5] hover:text-[#181A1F] focus-visible:outline-2 focus-visible:outline-[#5C636A] dark:text-[#9BA1A6] dark:hover:bg-[#1C1F26] dark:hover:text-[#ECEEF2]"
          >
            <CloseIcon className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}
