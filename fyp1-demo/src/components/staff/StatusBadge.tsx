// Small colored status badge reused across every staff list/detail screen —
// one status→color mapping instead of repeating it per screen.
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { FoundItemStatus, HandoverState, ReportStatus, UserStatus } from '@/store/types';

type Status = FoundItemStatus | ReportStatus | HandoverState | UserStatus;

const STYLES: Record<Status, string> = {
  filed: 'bg-muted text-muted-foreground',
  searching: 'bg-accent text-accent-foreground',
  matched: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
  verified: 'bg-sky-500/15 text-sky-600 dark:text-sky-400',
  resolved: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
  'awaiting-decision': 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
  approved: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
  rejected: 'bg-destructive/15 text-destructive',
  active: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
  suspended: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
  banned: 'bg-destructive/15 text-destructive',
};

const LABELS: Record<Status, string> = {
  filed: 'Filed',
  searching: 'Searching',
  matched: 'Matched',
  verified: 'Verified',
  resolved: 'Resolved',
  'awaiting-decision': 'Pending review',
  approved: 'Approved',
  rejected: 'Rejected',
  active: 'Active',
  suspended: 'Suspended',
  banned: 'Banned',
};

export function StatusBadge({ status, className }: { status: Status; className?: string }) {
  return (
    <Badge variant="outline" className={cn('border-transparent', STYLES[status], className)}>
      {LABELS[status]}
    </Badge>
  );
}
