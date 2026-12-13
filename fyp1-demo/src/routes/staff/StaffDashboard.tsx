// Staff landing page — no screenshot exists for this (INIT.md gap), built as
// a minimal at-a-glance summary + quick links, same spirit as ClaimantHome.
import { Link } from 'react-router';
import { ClipboardList, Inbox, PackageSearch } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { LoadingBlock } from '@/components/claimant/LoadingBlock';
import { useSimulatedLoad } from '@/lib/useSimulatedLoad';

export function StaffDashboard() {
  const foundItems = useStore((s) => s.foundItems);
  const lostReports = useStore((s) => s.lostReports);
  const recoveryCases = useStore((s) => s.recoveryCases);
  const users = useStore((s) => s.users);
  const loading = useSimulatedLoad();

  const officer = users.find((u) => u.role === 'staff');
  const searching = foundItems.filter((f) => f.status === 'searching').length;
  const queueSize = recoveryCases.filter((c) => c.state === 'awaiting-decision').length;

  if (loading) return <LoadingBlock label="Loading dashboard…" />;

  return (
    <div>
      <p className="text-sm text-muted-foreground">Good afternoon</p>
      <h1 className="text-2xl font-semibold text-foreground">{officer?.name ?? 'Officer'}</h1>

      <div className="mt-6 grid grid-cols-3 gap-4">
        <div className="rounded-2xl bg-card p-5 shadow-sm">
          <PackageSearch className="size-5 text-muted-foreground" />
          <p className="mt-3 text-2xl font-semibold text-foreground">{foundItems.length}</p>
          <p className="text-sm text-muted-foreground">Found items ({searching} searching)</p>
        </div>
        <div className="rounded-2xl bg-card p-5 shadow-sm">
          <ClipboardList className="size-5 text-muted-foreground" />
          <p className="mt-3 text-2xl font-semibold text-foreground">{lostReports.length}</p>
          <p className="text-sm text-muted-foreground">Lost reports on file</p>
        </div>
        <div className="rounded-2xl bg-card p-5 shadow-sm">
          <Inbox className="size-5 text-muted-foreground" />
          <p className="mt-3 text-2xl font-semibold text-foreground">{queueSize}</p>
          <p className="text-sm text-muted-foreground">Awaiting your decision</p>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-3 gap-4">
        <Link
          to="/staff/found-items/new"
          className="rounded-2xl border border-border bg-card p-5 text-sm font-medium text-foreground shadow-sm hover:bg-muted"
        >
          Register a found item →
        </Link>
        <Link
          to="/staff/case-review"
          className="rounded-2xl border border-border bg-card p-5 text-sm font-medium text-foreground shadow-sm hover:bg-muted"
        >
          Review ranked cases →
        </Link>
        <Link
          to="/staff/handover-queue"
          className="rounded-2xl border border-border bg-card p-5 text-sm font-medium text-foreground shadow-sm hover:bg-muted"
        >
          Handover queue →
        </Link>
      </div>
    </div>
  );
}
