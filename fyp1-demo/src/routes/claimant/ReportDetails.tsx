// A single lost-item report: its own fields (never disclosure-gated — this
// is the claimant's own data), status tracker, and entry into its ranked
// match list.
import { Navigate, useNavigate, useParams } from 'react-router';
import { useStore } from '@/store/useStore';
import { ScreenHeader } from '@/components/claimant/ScreenHeader';
import { StatusTracker } from '@/components/claimant/StatusTracker';
import { ItemThumb } from '@/components/shared/ItemThumb';
import { LoadingBlock } from '@/components/claimant/LoadingBlock';
import { Button } from '@/components/ui/button';
import { ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { useSimulatedLoad } from '@/lib/useSimulatedLoad';

const FIELD_LABELS = [
  ['itemType', 'Type'],
  ['colour', 'Colour'],
  ['brand', 'Brand or model'],
  ['distinctiveDetails', 'Distinctive marks'],
  ['location', 'Last seen'],
  ['time', 'When'],
] as const;

export function ReportDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const currentClaimantId = useStore((s) => s.currentClaimantId);
  const lostReports = useStore((s) => s.lostReports);
  const recoveryCases = useStore((s) => s.recoveryCases);

  const report = lostReports.find((r) => r.id === id && r.claimantId === currentClaimantId);
  // report.status === 'approved' already covers the approved case directly.
  // 'awaiting-decision' isn't its own status-tracker stage (report just
  // stays 'matched'/'verified' while a decision is pending), so that one
  // still needs a case lookup to distinguish from "no case yet".
  const awaitingCase = recoveryCases.find(
    (c) => c.lostReportId === report?.id && c.state === 'awaiting-decision',
  );
  // A direct release leaves the report 'matched' until the claimant runs
  // their own confirm/deny step (Verification.tsx in direct mode) — distinct
  // from awaitingCase above, which only makes sense once that's done.
  const directReleaseCase =
    report?.status === 'matched'
      ? recoveryCases.find(
          (c) => c.lostReportId === report.id && c.origin === 'direct-release' && c.state === 'awaiting-decision',
        )
      : undefined;
  const loading = useSimulatedLoad(undefined, [id]);
  if (!report) return <Navigate to="/claimant" replace />;

  if (loading) {
    return (
      <div className="flex h-full flex-col overflow-y-auto pb-6">
        <ScreenHeader title="Report" back={{ label: 'Home', to: '/claimant' }} />
        <LoadingBlock label="Loading your report…" />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-y-auto pb-6">
      <ScreenHeader title="Report" back={{ label: 'Home', to: '/claimant' }} />

      <div className="px-6 pt-2">
        <div className="aspect-video w-full overflow-hidden rounded-2xl">
          <ItemThumb itemType={report.itemType} unlockedPhoto={report.photo} className="text-5xl" />
        </div>
        <div className="mt-3">
          <p className="font-medium text-foreground">Lost {report.itemType}</p>
          <p className="text-xs text-muted-foreground">RCL-{report.id.toUpperCase()}</p>
        </div>

        <div className="mt-4 rounded-2xl bg-card p-4 shadow-sm">
          <StatusTracker status={report.status} />
        </div>

        <div className="mt-4 divide-y divide-border rounded-2xl bg-card shadow-sm">
          {FIELD_LABELS.map(([key, label]) => (
            <div key={key} className="flex items-center justify-between px-4 py-3">
              <span className="text-xs text-muted-foreground">{label}</span>
              <span className="text-sm text-foreground">
                {key === 'time' ? new Date(report.time).toLocaleString() : report[key]}
              </span>
            </div>
          ))}
        </div>

        {report.status === 'resolved' ? (
          // Not a tracker stage (StatusTracker.tsx) — resolved is surfaced
          // here instead, since it isn't progress info the claimant needs
          // to track, just a closing confirmation.
          <div className="mt-6 flex items-center gap-2 rounded-2xl bg-muted p-4 text-sm text-muted-foreground">
            <CheckCircle2 className="size-4 shrink-0" />
            Collected — this case is closed.
          </div>
        ) : report.status === 'approved' ? (
          <div className="mt-6 flex items-center gap-2 rounded-2xl bg-accent p-4 text-sm text-accent-foreground">
            <CheckCircle2 className="size-4 shrink-0" />
            Ready for collection — bring your student ID to the security office.
          </div>
        ) : directReleaseCase ? (
          <Button
            className="mt-6 w-full rounded-2xl py-3.5"
            onClick={() => navigate(`/claimant/verify/${report.id}/${directReleaseCase.foundItemId}`)}
          >
            Review released details
            <ArrowRight className="size-4" />
          </Button>
        ) : awaitingCase ? (
          <div className="mt-6 flex items-center gap-2 rounded-2xl bg-accent p-4 text-sm text-accent-foreground">
            <Clock className="size-4 shrink-0" />
            Awaiting staff decision in the handover queue.
          </div>
        ) : (
          <Button
            className="mt-6 w-full rounded-2xl py-3.5"
            onClick={() => navigate(`/claimant/reports/${report.id}/matches`)}
          >
            View possible matches
            <ArrowRight className="size-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
