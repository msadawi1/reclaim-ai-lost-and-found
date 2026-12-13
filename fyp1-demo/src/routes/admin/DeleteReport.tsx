// Delete report (spec-admin.md): resolved reports are blocked with an explicit
// record-keeping message; active reports are deleted and removed from the
// shared store, disappearing from claimant/staff views live. The "reason for
// deletion" field is kept for visual fidelity to the screenshot but is UI-only
// — there's no audit-trail concept or store field for it in this prototype.
import { useState } from 'react';
import { toast } from 'sonner';
import { Loader2, Search, ShieldAlert, Trash2 } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { ItemThumb } from '@/components/shared/ItemThumb';
import { StatusBadge } from '@/components/staff/StatusBadge';
import { LoadingBlock } from '@/components/claimant/LoadingBlock';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useSimulatedLoad, FETCH_DELAY_MS } from '@/lib/useSimulatedLoad';

export function DeleteReport() {
  const lostReports = useStore((s) => s.lostReports);
  const users = useStore((s) => s.users);
  const deleteReport = useStore((s) => s.deleteReport);
  const loading = useSimulatedLoad();

  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | undefined>(lostReports[0]?.id);
  const [reason, setReason] = useState('');
  const [deleting, setDeleting] = useState(false);

  if (loading) return <LoadingBlock label="Loading reports…" />;

  const q = query.trim().toLowerCase();
  const visible = lostReports.filter(
    (r) => !q || r.itemType.toLowerCase().includes(q) || r.location.toLowerCase().includes(q),
  );
  const selected = lostReports.find((r) => r.id === selectedId);
  const claimant = selected ? users.find((u) => u.id === selected.claimantId) : undefined;

  const handleSelect = (id: string) => {
    setSelectedId(id);
    setReason('');
  };

  const handleDelete = () => {
    if (!selected) return;
    setDeleting(true);
    setTimeout(() => {
      const result = deleteReport(selected.id);
      setDeleting(false);
      if (result.ok) {
        toast.success('Report deleted.');
        const remaining = useStore.getState().lostReports;
        setSelectedId(remaining[0]?.id);
        setReason('');
      } else {
        toast.error(result.message);
      }
    }, FETCH_DELAY_MS);
  };

  return (
    <div className="flex h-full gap-6">
      <div className="w-80 shrink-0">
        <h1 className="text-2xl font-semibold text-foreground">Delete Report</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Permanently remove a claimant's lost-item report. Resolved reports cannot be deleted.
        </p>

        <div className="relative mt-4">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search reports…"
            className="pl-9"
          />
        </div>

        <div className="mt-3 flex flex-col gap-1 overflow-y-auto">
          {visible.map((r) => {
            const owner = users.find((u) => u.id === r.claimantId);
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => handleSelect(r.id)}
                className={`flex items-start gap-3 rounded-2xl px-3 py-2.5 text-left ${
                  r.id === selectedId ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
                }`}
              >
                <div className="size-9 shrink-0">
                  <ItemThumb itemType={r.itemType} unlockedPhoto={r.photo} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs opacity-70">RCL-{r.id.toUpperCase()}</span>
                    <StatusBadge status={r.status} />
                  </div>
                  <p className="text-sm font-medium">{r.itemType}</p>
                  <p className={`text-xs ${r.id === selectedId ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>
                    {owner?.name ?? 'Unknown'} · {new Date(r.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </button>
            );
          })}
          {visible.length === 0 && <p className="px-3 py-8 text-center text-sm text-muted-foreground">No reports match.</p>}
        </div>
      </div>

      <div className="flex-1">
        {!selected ? (
          <p className="text-sm text-muted-foreground">No reports on file.</p>
        ) : (
          <>
            <div className="flex items-center gap-3 rounded-2xl bg-card p-4 shadow-sm">
              <div className="size-10 shrink-0">
                <ItemThumb itemType={selected.itemType} unlockedPhoto={selected.photo} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-medium text-foreground">{selected.itemType}</p>
                  <StatusBadge status={selected.status} />
                </div>
                <p className="text-xs text-muted-foreground">
                  RCL-{selected.id.toUpperCase()} · Filed by {claimant?.name ?? 'Unknown'} ·{' '}
                  {new Date(selected.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            {selected.status === 'resolved' ? (
              <div className="mt-4 flex items-start gap-3 rounded-2xl bg-emerald-500/10 p-4">
                <ShieldAlert className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <p className="text-sm text-emerald-700 dark:text-emerald-400">
                  Resolved reports are retained for record-keeping and cannot be deleted.
                </p>
              </div>
            ) : (
              <>
                <div className="mt-4 flex items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 p-4">
                  <Trash2 className="mt-0.5 size-4 shrink-0 text-destructive" />
                  <div>
                    <p className="text-sm font-medium text-destructive">Deleting this report is permanent</p>
                    <p className="mt-1 text-xs text-destructive/80">
                      The report will be removed from the shared store immediately. Any active matches against it
                      will be unlinked.
                    </p>
                  </div>
                </div>

                <Label className="mt-4 mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Reason for deletion *
                </Label>
                <Textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Enter a reason…"
                />

                <div className="mt-4 flex justify-end gap-2">
                  <Button variant="outline" className="rounded-2xl" disabled={deleting} onClick={() => setReason('')}>
                    Cancel
                  </Button>
                  <Button
                    variant="destructive"
                    className="rounded-2xl"
                    disabled={deleting || !reason.trim()}
                    onClick={handleDelete}
                  >
                    {deleting ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
                    Delete report permanently
                  </Button>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
