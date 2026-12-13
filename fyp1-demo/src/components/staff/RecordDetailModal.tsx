// Shared read-only detail modal for every staff record row/card (Found
// Items, Lost Reports, Handover Queue, Case Review) — view-only, no actions,
// since staff has no store action to edit a record's fields after creation.
// One shared component so every list renders the exact same layout instead
// of drifting apart.
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ItemThumb } from '@/components/shared/ItemThumb';
import { StatusBadge } from '@/components/staff/StatusBadge';
import type { FoundItemStatus, ReportStatus } from '@/store/types';

export interface RecordDetailField {
  label: string;
  value: string;
}

interface RecordDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Header identity line — item type for a found item, "<name>'s Report" for a lost report. */
  title: string;
  /** Optional secondary header line — the identity axis title doesn't cover (e.g. item type under a claimant's name). */
  subtitle?: string;
  /** Item type only, for the thumbnail's emoji fallback — not shown as text. */
  itemType: string;
  photo?: string;
  status: FoundItemStatus | ReportStatus;
  fields: RecordDetailField[];
}

export function RecordDetailModal({
  open,
  onOpenChange,
  title,
  subtitle,
  itemType,
  photo,
  status,
  fields,
}: RecordDetailModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <div className="flex items-start justify-between pr-6">
            <div>
              <DialogTitle>{title}</DialogTitle>
              {subtitle && <p className="mt-0.5 text-sm text-muted-foreground">{subtitle}</p>}
            </div>
            <StatusBadge status={status} />
          </div>
        </DialogHeader>

        <div className="aspect-video w-full overflow-hidden rounded-2xl">
          <ItemThumb itemType={itemType} unlockedPhoto={photo} className="text-5xl" />
        </div>

        <div className="divide-y divide-border rounded-2xl bg-background">
          {fields.map((f) => (
            <div key={f.label} className="flex items-start justify-between gap-4 px-4 py-3">
              <span className="text-xs text-muted-foreground">{f.label}</span>
              <span className="text-right text-sm text-foreground">{f.value}</span>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
