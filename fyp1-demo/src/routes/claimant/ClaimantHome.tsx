// Claimant home (spec-claimant.md): active lost-item report(s) with a status
// tracker, an in-app match notification banner, and entry points into the
// reporting flow and manual browsing.
import { Link, useNavigate } from 'react-router';
import { Bell, CheckCircle2, ClipboardList, Plus, Sparkles } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { StatusTracker } from '@/components/claimant/StatusTracker';
import { ScreenHeader } from '@/components/claimant/ScreenHeader';
import { LoadingBlock } from '@/components/claimant/LoadingBlock';
import { emojiForItemType } from '@/lib/itemMeta';
import type { AppNotification, LostItemReport } from '@/store/types';
import { useSimulatedLoad } from '@/lib/useSimulatedLoad';

function reportForNotification(notif: AppNotification, myReports: LostItemReport[]) {
  return (
    myReports.find((r) => notif.message.toLowerCase().includes(r.itemType.toLowerCase())) ??
    myReports.find((r) => r.status !== 'resolved')
  );
}

export function ClaimantHome() {
  const navigate = useNavigate();
  const currentClaimantId = useStore((s) => s.currentClaimantId);
  const users = useStore((s) => s.users);
  const lostReports = useStore((s) => s.lostReports);
  const notifications = useStore((s) => s.notifications);
  const markNotificationRead = useStore((s) => s.markNotificationRead);
  const loading = useSimulatedLoad();

  const me = users.find((u) => u.id === currentClaimantId);
  const myReports = lostReports.filter((r) => r.claimantId === currentClaimantId);
  const myNotifications = notifications.filter((n) => n.userId === currentClaimantId);
  const unread = myNotifications.filter((n) => !n.read);
  const banner = unread.find((n) => n.kind === 'match-found') ?? unread[0];

  const handleBannerClick = () => {
    if (!banner) return;
    markNotificationRead(banner.id);
    const report = reportForNotification(banner, myReports);
    if (report) navigate(`/claimant/reports/${report.id}/matches`);
  };

  if (loading) {
    return (
      <div className="flex h-full flex-col overflow-y-auto pb-6">
        <ScreenHeader title="Home" />
        <LoadingBlock label="Loading your reports…" />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-y-auto pb-6">
      <ScreenHeader title="Home" />

      <div className="flex items-center justify-between px-6 pt-2">
        <div>
          <p className="text-sm text-muted-foreground">Good afternoon</p>
          <p className="text-xl font-semibold text-foreground">{me?.name ?? 'Claimant'}</p>
        </div>
        <button
          type="button"
          onClick={() => myNotifications.forEach((n) => !n.read && markNotificationRead(n.id))}
          className="relative flex size-9 items-center justify-center rounded-full bg-muted text-foreground"
          aria-label="Notifications"
        >
          <Bell className="size-4" />
          {unread.length > 0 && <span className="absolute top-1 right-1 size-2 rounded-full bg-destructive" />}
        </button>
      </div>

      {banner && (
        <button
          type="button"
          onClick={handleBannerClick}
          className="mx-6 mt-4 flex items-start gap-3 rounded-2xl border-l-4 border-l-primary bg-card p-4 text-left shadow-sm"
        >
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
            <Sparkles className="size-4" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-foreground">Possible match found</p>
            <p className="text-sm text-muted-foreground">{banner.message}</p>
          </div>
        </button>
      )}

      <p className="mt-6 px-6 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {myReports.length > 1 ? 'Your active reports' : 'Your active report'}
      </p>

      <div className="mt-2 flex flex-col gap-3 px-6">
        {myReports.length === 0 && (
          <p className="rounded-2xl border border-dashed border-border p-4 text-sm text-muted-foreground">
            No lost-item reports yet.
          </p>
        )}
        {myReports.map((report) => (
          <div key={report.id} className="rounded-2xl bg-card p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="text-xl">{emojiForItemType(report.itemType)}</span>
              <div className="flex-1">
                <p className="font-medium text-foreground">{report.itemType}</p>
                <p className="text-xs text-muted-foreground">RCL-{report.id.toUpperCase()}</p>
              </div>
            </div>
            <div className="mt-4">
              <StatusTracker status={report.status} />
            </div>
            {report.status === 'approved' && (
              <div className="mt-3 flex items-center gap-1.5 rounded-xl bg-accent px-3 py-2 text-xs font-medium text-accent-foreground">
                <CheckCircle2 className="size-3.5 shrink-0" />
                Ready for collection
              </div>
            )}
            {report.status === 'resolved' && (
              <div className="mt-3 flex items-center gap-1.5 rounded-xl bg-muted px-3 py-2 text-xs text-muted-foreground">
                <CheckCircle2 className="size-3.5 shrink-0" />
                Collected
              </div>
            )}
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                Filed {new Date(report.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
              </span>
              <Link to={`/claimant/reports/${report.id}`} className="text-sm font-medium text-primary">
                View details →
              </Link>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 px-6">
        <Link
          to="/claimant/browse"
          className="flex flex-col items-center gap-2 rounded-2xl bg-card p-5 text-center shadow-sm"
        >
          <span className="flex size-10 items-center justify-center rounded-full bg-muted">
            <ClipboardList className="size-4" />
          </span>
          <span className="text-sm font-medium text-foreground">Browse found items</span>
        </Link>
        <Link
          to="/claimant/report"
          className="flex flex-col items-center gap-2 rounded-2xl bg-card p-5 text-center shadow-sm"
        >
          <span className="flex size-10 items-center justify-center rounded-full bg-muted">
            <Plus className="size-4" />
          </span>
          <span className="text-sm font-medium text-foreground">Report a loss</span>
        </Link>
      </div>
    </div>
  );
}
