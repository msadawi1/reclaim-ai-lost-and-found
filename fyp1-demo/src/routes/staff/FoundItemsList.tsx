// Record management — found items (spec-staff.md). Scoped to view + search
// per the record-management decision: no store action exists to edit a
// record's fields after creation, so this stays read-only.
import { useState } from 'react';
import { Link } from 'react-router';
import { Plus, Search } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { ItemThumb } from '@/components/shared/ItemThumb';
import { StatusBadge } from '@/components/staff/StatusBadge';
import { RecordDetailModal } from '@/components/staff/RecordDetailModal';
import { LoadingBlock } from '@/components/claimant/LoadingBlock';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useSimulatedLoad } from '@/lib/useSimulatedLoad';
import type { FoundItemRecord } from '@/store/types';

export function FoundItemsList() {
  const foundItems = useStore((s) => s.foundItems);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<FoundItemRecord | null>(null);
  const loading = useSimulatedLoad();

  if (loading) return <LoadingBlock label="Loading found items…" />;

  const q = query.trim().toLowerCase();
  const visible = foundItems.filter(
    (f) => !q || f.itemType.toLowerCase().includes(q) || f.location.toLowerCase().includes(q) || f.brand.toLowerCase().includes(q),
  );

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Found Items</h1>
          <p className="text-sm text-muted-foreground">{foundItems.length} record(s) registered</p>
        </div>
        <Button asChild className="rounded-2xl">
          <Link to="/staff/found-items/new">
            <Plus className="size-4" />
            Register found item
          </Link>
        </Button>
      </div>

      <div className="relative mt-6 max-w-sm">
        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by type, location, or brand…"
          className="pl-9"
        />
      </div>

      <div className="mt-4 divide-y divide-border rounded-2xl bg-card shadow-sm">
        {visible.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelected(item)}
            className="flex w-full items-center gap-4 px-4 py-3 text-left hover:bg-muted"
          >
            <div className="size-10 shrink-0">
              <ItemThumb itemType={item.itemType} unlockedPhoto={item.photo} />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">
                {item.itemType} · {item.brand || 'No brand'}
              </p>
              <p className="text-xs text-muted-foreground">
                {item.colour} · 📍 {item.location} · Found {new Date(item.time).toLocaleDateString()}
              </p>
            </div>
            <StatusBadge status={item.status} />
          </button>
        ))}
        {visible.length === 0 && (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground">No found items match your search.</p>
        )}
      </div>

      <RecordDetailModal
        open={!!selected}
        onOpenChange={(open) => !open && setSelected(null)}
        title={selected?.itemType ?? ''}
        itemType={selected?.itemType ?? ''}
        photo={selected?.photo}
        status={selected?.status ?? 'searching'}
        fields={
          selected
            ? [
                { label: 'Colour', value: selected.colour },
                { label: 'Brand or model', value: selected.brand || 'No brand' },
                { label: 'Distinctive details', value: selected.distinctiveDetails || '—' },
                { label: 'Location found', value: selected.location },
                { label: 'Date found', value: new Date(selected.time).toLocaleDateString() },
                { label: 'Registered', value: new Date(selected.createdAt).toLocaleDateString() },
              ]
            : []
        }
      />
    </div>
  );
}
