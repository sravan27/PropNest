'use client';

import { useRef } from 'react';
import { FileText, Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Step4Props {
  file: File | null;
  onFileChange: (file: File | null) => void;
}

export function Step4Document({ file, onFileChange }: Step4Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h2 className="text-lg font-semibold mb-1">Lease Document</h2>
        <p className="text-sm text-muted-foreground">
          Attach the lease agreement PDF for the tenant to review. You can skip this and add it later.
        </p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".pdf,application/pdf"
        className="hidden"
        onChange={(e) => onFileChange(e.target.files?.[0] ?? null)}
      />

      {file ? (
        <div className="flex items-center justify-between rounded-lg border bg-muted/30 p-4">
          <div className="flex items-center gap-3 text-sm">
            <FileText className="h-5 w-5 text-primary" />
            <div>
              <p className="font-medium">{file.name}</p>
              <p className="text-xs text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={() => { onFileChange(null); if (inputRef.current) inputRef.current.value = ''; }}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex w-full flex-col items-center gap-2 rounded-lg border-2 border-dashed p-10 text-sm text-muted-foreground hover:border-primary/50 hover:bg-muted/30 transition-colors"
        >
          <Upload className="h-6 w-6" />
          <span className="font-medium text-foreground">Click to upload a PDF</span>
          <span className="text-xs">Lease agreement, up to 10 MB</span>
        </button>
      )}
    </div>
  );
}
