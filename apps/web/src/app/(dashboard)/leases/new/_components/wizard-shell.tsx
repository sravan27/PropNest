'use client';

import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

const STEPS = [
  'Property & Unit',
  'Tenant',
  'Lease Terms',
  'Document',
  'Review & Send',
];

interface WizardShellProps {
  step: number;
  children: React.ReactNode;
  onBack?: () => void;
  onNext?: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
  loading?: boolean;
}

export function WizardShell({
  step,
  children,
  onBack,
  onNext,
  nextLabel = 'Continue',
  nextDisabled = false,
  loading = false,
}: WizardShellProps) {
  return (
    <div className="flex flex-col min-h-[calc(100vh-8rem)]">
      {/* Step indicator */}
      <div className="mb-8">
        <div className="flex items-center gap-0">
          {STEPS.map((label, i) => {
            const stepNum = i + 1;
            const isDone = stepNum < step;
            const isActive = stepNum === step;

            return (
              <div key={label} className="flex items-center flex-1 last:flex-none">
                <div className="flex flex-col items-center gap-1.5">
                  <div
                    className={cn(
                      'flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-colors',
                      isDone && 'bg-primary text-primary-foreground',
                      isActive && 'border-2 border-primary bg-background text-primary',
                      !isDone && !isActive && 'border-2 border-muted-foreground/30 bg-background text-muted-foreground',
                    )}
                  >
                    {isDone ? <Check className="h-3.5 w-3.5" /> : stepNum}
                  </div>
                  <span
                    className={cn(
                      'hidden text-xs font-medium sm:block',
                      isActive ? 'text-primary' : isDone ? 'text-muted-foreground' : 'text-muted-foreground/50',
                    )}
                  >
                    {label}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <div
                    className={cn(
                      'mx-2 mb-5 h-0.5 flex-1',
                      isDone ? 'bg-primary' : 'bg-muted-foreground/20',
                    )}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1">{children}</div>

      {/* Footer */}
      <div className="mt-8 flex items-center justify-between border-t pt-4">
        <Button variant="outline" onClick={onBack} disabled={!onBack || loading}>
          ← Back
        </Button>
        <span className="text-xs text-muted-foreground">Step {step} of {STEPS.length}</span>
        <Button onClick={onNext} disabled={nextDisabled || loading}>
          {loading ? 'Processing...' : nextLabel}
        </Button>
      </div>
    </div>
  );
}
