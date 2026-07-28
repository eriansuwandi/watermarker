'use client';

import { useCallback, useRef, useState } from 'react';

interface DropzoneProps {
  onFile: (file: File) => void;
}

export function Dropzone({ onFile }: DropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(
    (files: FileList | null) => {
      const file = files?.[0];
      if (file) onFile(file);
    },
    [onFile],
  );

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        handleFiles(e.dataTransfer.files);
      }}
      className={`flex h-full min-h-[320px] w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
        isDragging
          ? 'border-[#92ba92] bg-[#92ba92]/15 dark:border-[#92ba92] dark:bg-[#92ba92]/10'
          : 'border-[#78938a]/40 bg-white/60 hover:border-[#92ba92] hover:bg-[#92ba92]/10 dark:border-zinc-700 dark:bg-transparent dark:hover:border-[#78938a] dark:hover:bg-[#92ba92]/10'
      }`}
    >
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="h-10 w-10 text-[#78938a]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V4.5m0 0L7 9.5m5-5 5 5M4.5 16.5v2A2.5 2.5 0 0 0 7 21h10a2.5 2.5 0 0 0 2.5-2.5v-2" />
      </svg>
      <div>
        <p className="font-medium text-zinc-700 dark:text-zinc-200">Drop an image here, or click to choose one</p>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">JPEG, PNG or WebP, up to 25MB</p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
    </div>
  );
}
