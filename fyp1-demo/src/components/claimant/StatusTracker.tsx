// Claimant-facing status tracker (spec-general.md §7): filed → matched →
// verified → approved. Stage labels/order are the spec terminology exactly
// — do not rename or reorder even if a screenshot shows different labels.
//
// 'searching' and 'resolved' are real ReportStatus values but deliberately
// not tracker nodes:
// - 'searching' is continuous, not a discrete completed milestone — there's
//   nothing to check off. It's implied instead by 'Matched' sitting pending
//   ("still searching for that match").
// - 'resolved' isn't relevant progress detail for the claimant; surfaced
//   elsewhere as a separate "collected" indicator.
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ReportStatus } from '@/store/types';

const STAGES: { key: ReportStatus; label: string }[] = [
  { key: 'filed', label: 'Filed' },
  { key: 'matched', label: 'Matched' },
  { key: 'verified', label: 'Verified' },
  { key: 'approved', label: 'Approved' },
];

// Maps the real status onto a tracker node index. The current stage is
// "done" (checked); the next one is "pending" (ring + dot) — a stage still
// further ahead than that just stays plain hollow, nothing to highlight yet.
function stageIndex(status: ReportStatus): number {
  switch (status) {
    case 'filed':
    case 'searching':
      return 0;
    case 'matched':
      return 1;
    case 'verified':
      return 2;
    case 'approved':
    case 'resolved':
      return 3;
  }
}

export function StatusTracker({ status }: { status: ReportStatus }) {
  const currentIndex = stageIndex(status);

  return (
    <div className="flex items-start justify-between">
      {STAGES.map((stage, i) => {
        const done = i <= currentIndex;
        const pending = i === currentIndex + 1;
        return (
          <div key={stage.key} className="flex flex-1 flex-col items-center gap-1.5">
            <div className="flex w-full items-center">
              {i > 0 && (
                <div className={cn('h-0.5 flex-1', i <= currentIndex + 1 ? 'bg-primary' : 'bg-border')} />
              )}
              <div
                className={cn(
                  'flex size-7 shrink-0 items-center justify-center rounded-full border-2 text-xs',
                  done && 'border-primary bg-primary text-primary-foreground',
                  pending && 'border-primary bg-background text-primary ring-2 ring-primary/30',
                  !done && !pending && 'border-border bg-background text-muted-foreground',
                )}
              >
                {done ? <Check className="size-3.5" /> : <span className="size-2 rounded-full bg-current" />}
              </div>
              {i < STAGES.length - 1 && (
                <div className={cn('h-0.5 flex-1', i <= currentIndex ? 'bg-primary' : 'bg-border')} />
              )}
            </div>
            <span
              className={cn(
                'text-[11px] font-medium',
                pending ? 'text-primary' : done ? 'text-foreground' : 'text-muted-foreground',
              )}
            >
              {stage.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
