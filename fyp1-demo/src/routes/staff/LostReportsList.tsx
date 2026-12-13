// Record management — lost-item reports (spec-staff.md). View + search only,
// same scope decision as FoundItemsList.
import { useState } from 'react';
import { Search } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { ItemThumb } from '@/components/shared/ItemThumb';
import { StatusBadge } from '@/components/staff/StatusBadge';
import { RecordDetailModal } from '@/components/staff/RecordDetailModal';
import { LoadingBlock } from '@/components/claimant/LoadingBlock';
import { Input } from '@/components/ui/input';
import { useSimulatedLoad } from '@/lib/useSimulatedLoad';
import type { LostItemReport } from '@/store/types';

export function LostReportsList() {
  const lostReports = useStore((s) => s.lostReports);
  const users = useStore((s) => s.users);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<LostItemReport | null>(null);
  const loading = useSimulatedLoad();

  if (loading) return <LoadingBlock label="Loading lost reports…" />;

  const q = query.trim().toLowerCase();
  const visible = lostReports.filter(
    (r) => !q || r.itemType.toLowerCase().includes(q) || r.location.toLowerCase().includes(q),
  );

  return (
    <div>
      <h1 className="text-2xl font-semibold text-foreground">Lost Reports</h1>
      <p className="text-sm text-muted-foreground">{lostReports.length} report(s) on file</p>

      <div className="relative mt-6 max-w-sm">
        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by type or location…"
          className="pl-9"
        />
      </div>

      <div className="mt-4 divide-y divide-border rounded-2xl bg-card shadow-sm">
        {visible.map((report) => {
          const claimant = users.find((u) => u.id === report.claimantId);
          return (
            <button
              key={report.id}
              type="button"
              onClick={() => setSelected(report)}
              className="flex w-full items-center gap-4 px-4 py-3 text-left hover:bg-muted"
            >
              <div className="size-10 shrink-0">
                <ItemThumb itemType={report.itemType} unlockedPhoto={report.photo} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">{report.itemType}</p>
                <p className="text-xs text-muted-foreground">
                  {claimant?.name ?? 'Unknown claimant'} · 📍 {report.location} · Filed{' '}
                  {new Date(report.createdAt).toLocaleDateString()}
                </p>
              </div>
              <StatusBadge status={report.status} />
            </button>
          );
        })}
        {visible.length === 0 && (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground">No lost reports match your search.</p>
        )}
      </div>

      <RecordDetailModal
        open={!!selected}
        onOpenChange={(open) => !open && setSelected(null)}
        title={selected ? `${users.find((u) => u.id === selected.claimantId)?.name ?? 'Unknown claimant'}'s Report` : ''}
        subtitle={selected?.itemType}
        itemType={selected?.itemType ?? ''}
        photo={selected?.photo}
        status={selected?.status ?? 'filed'}
        fields={
          selected
            ? [
                { label: 'Colour', value: selected.colour },
                { label: 'Brand or model', value: selected.brand || 'No brand' },
                { label: 'Distinctive details', value: selected.distinctiveDetails || '—' },
                { label: 'Last seen', value: selected.location },
                { label: 'Date lost', value: new Date(selected.time).toLocaleDateString() },
                { label: 'Filed', value: new Date(selected.createdAt).toLocaleDateString() },
              ]
            : []
        }
      />
    </div>
  );
}
