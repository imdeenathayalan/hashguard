import { useState } from 'react';
import { useToast } from '@/app/providers';
import { CheckIcon, CopyIcon } from '@/components/icons';
import { Button } from './Button';

interface CopyButtonProps {
  readonly value: string;
  readonly label?: string;
  readonly size?: 'sm' | 'md';
}

export function CopyButton({ value, label = 'Copy', size = 'sm' }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const { showToast } = useToast();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      showToast('Copied to clipboard', 'success');
      window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      showToast('Clipboard access denied', 'error');
    }
  };

  return (
    <Button
      variant="secondary"
      size={size}
      onClick={() => {
        void handleCopy();
      }}
      aria-label={`Copy ${label}`}
    >
      {copied ? (
        <>
          <CheckIcon
            className="h-3.5 w-3.5 text-[#345942] dark:text-[#7CA38A]"
            aria-hidden="true"
          />
          <span>Copied</span>
        </>
      ) : (
        <>
          <CopyIcon className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </Button>
  );
}
