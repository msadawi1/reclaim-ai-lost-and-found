// Manual browsing of the found-items log (spec-claimant.md). Disclosure
// rule (spec-general.md §11): only item type and found location are shown.
// Everything else lives behind <DebugReveal> for presenter use only.
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Search } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { ScreenHeader } from '@/components/claimant/ScreenHeader';
import { ItemThumb } from '@/components/shared/ItemThumb';
import { DebugReveal } from '@/components/DebugReveal';
import { LoadingBlock } from '@/components/claimant/LoadingBlock';
import { Input } from '@/components/ui/input';
import { useSimulatedLoad } from '@/lib/useSimulatedLoad';

export function BrowseFound() {
  const foundItems = useStore((s) => s.foundItems);
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const loading = useSimulatedLoad();

  const visible = foundItems
    // 'approved' items are already earmarked for a claimant awaiting
    // collection — same as 'resolved', they shouldn't be offered for browsing.
    .filter((f) => f.status !== 'resolved' && f.status !== 'approved')
    .filter((f) => {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return f.itemType.toLowerCase().includes(q) || f.location.toLowerCase().includes(q);
    });

  if (loading) {
    return (
      <div className="flex h-full flex-col overflow-y-auto pb-6">
        <ScreenHeader title="Browse found items" back={{ label: 'Home', to: '/claimant' }} />
        <LoadingBlock label="Loading the found-items log…" />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-y-auto pb-6">
      <ScreenHeader title="Browse found items" back={{ label: 'Home', to: '/claimant' }} />

      <div className="px-6 pt-2">
        <div className="relative">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by type or location…"
            className="rounded-2xl bg-input-background pl-9"
          />
        </div>
        <p className="mt-3 text-sm text-muted-foreground">{visible.length} item(s) found on campus</p>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 px-6">
        {visible.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => navigate(`/claimant/browse/${item.id}`)}
            className="flex flex-col gap-2 rounded-2xl bg-card p-3 text-left shadow-sm"
          >
            <div className="aspect-square w-full">
              <ItemThumb itemType={item.itemType} className="text-3xl" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">{item.itemType}</p>
              <p className="text-xs text-muted-foreground">{item.location}</p>
            </div>
            <DebugReveal label="hidden until verified">
              <p>Colour: {item.colour}</p>
              <p>Brand: {item.brand}</p>
              <p>Details: {item.distinctiveDetails}</p>
            </DebugReveal>
          </button>
        ))}
        {visible.length === 0 && (
          <p className="col-span-2 rounded-2xl border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
            No found items match your search.
          </p>
        )}
      </div>
    </div>
  );
}
