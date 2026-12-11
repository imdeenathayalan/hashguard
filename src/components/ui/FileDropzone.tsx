import { useId, useRef, useState, type DragEvent } from 'react';
import { CloseIcon, UploadIcon } from '@/components/icons';
import { formatBytes, sanitizeFilename } from '@/lib/utils';

interface FileDropzoneProps {
  readonly file: File | null;
  readonly onFileSelect: (file: File | null) => void;
  readonly label?: string;
  readonly disabled?: boolean;
}

export function FileDropzone({
  file,
  onFileSelect,
  label = 'File',
  disabled = false,
}: FileDropzoneProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!disabled) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    const droppedFile = event.dataTransfer.files[0];
    if (droppedFile) {
      onFileSelect(droppedFile);
    }
  };

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={inputId}
        className="block text-[11px] font-medium uppercase tracking-wider text-[#5C636A] dark:text-[#9BA1A6]"
      >
        {label}
      </label>

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative rounded-[2px] border border-dashed p-4 transition-colors ${
          isDragging
            ? 'border-[#181A1F] bg-[#F1F3F5] dark:border-[#ECEEF2] dark:bg-[#1C1F26]'
            : 'border-[#DEE2E6] bg-[#F8F9FA] hover:border-[#ADB5BD] dark:border-[#2E333D] dark:bg-[#0B0D10] dark:hover:border-[#4B5260]'
        } ${disabled ? 'cursor-not-allowed opacity-55' : 'cursor-pointer'}`}
        onClick={() => {
          if (!disabled) {
            inputRef.current?.click();
          }
        }}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          disabled={disabled}
          className="sr-only"
          onChange={(event) => {
            const selected = event.target.files?.[0] ?? null;
            onFileSelect(selected);
            event.target.value = '';
          }}
        />

        {file ? (
          <div className="flex items-center justify-between gap-3 text-left">
            <div className="min-w-0">
              <p className="truncate font-mono text-xs font-medium text-[#181A1F] dark:text-[#ECEEF2]">
                {sanitizeFilename(file.name)}
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-[#5C636A] dark:text-[#9BA1A6]">
                {formatBytes(file.size)}
              </p>
            </div>
            <button
              type="button"
              disabled={disabled}
              aria-label="Remove selected file"
              onClick={(event) => {
                event.stopPropagation();
                onFileSelect(null);
              }}
              className="rounded-[2px] p-1 text-[#5C636A] hover:bg-[#E9ECEF] hover:text-[#181A1F] focus-visible:outline-2 focus-visible:outline-[#5C636A] dark:text-[#9BA1A6] dark:hover:bg-[#1C1F26] dark:hover:text-[#ECEEF2]"
            >
              <CloseIcon className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-3 py-1">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] border border-[#DEE2E6] bg-white text-[#5C636A] dark:border-[#2E333D] dark:bg-[#16181D] dark:text-[#9BA1A6]">
              <UploadIcon className="h-3.5 w-3.5" aria-hidden="true" />
            </div>
            <div className="text-left">
              <p className="text-xs font-medium text-[#181A1F] dark:text-[#ECEEF2]">
                Drop file or browse
              </p>
              <p className="text-[11px] text-[#686E75]">Local browser processing</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
