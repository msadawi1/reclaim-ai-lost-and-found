// Handover queue (spec-staff.md): every case awaiting a decision, reached via
// direct release OR claimant verification. Staff hold final authority — no
// item is handed over without approval, and no case closes without
// "Record handover" after the in-person exchange.
import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { CheckCircle2, Loader2, ShieldAlert, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '@/store/useStore';
import { ItemThumb } from '@/components/shared/ItemThumb';
import { RecordDetailModal } from '@/components/staff/RecordDetailModal';
import { LoadingBlock } from '@/components/claimant/LoadingBlock';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { useSimulatedLoad, FETCH_DELAY_MS } from '@/lib/useSimulatedLoad';

type Decision = 'approve' | 'reject' | 'record';

export function HandoverQueue() {
  const { caseId } = useParams<{ caseId: string }>();
  const navigate = useNavigate();

  const recoveryCases = useStore((s) => s.recoveryCases);
  const foundItems = useStore((s) => s.foundItems);
  const lostReports = useStore((s) => s.lostReports);
  const verificationSessions = useStore((s) => s.verificationSessions);
  const rankedMatches = useStore((s) => s.rankedMatches);
  const users = useStore((s) => s.users);
  const approveHandover = useStore((s) => s.approveHandover);
  const rejectHandover = useStore((s) => s.rejectHandover);
  const recordHandover = useStore((s) => s.recordHandover);

  const loading = useSimulatedLoad();
  const [deciding, setDeciding] = useState<Decision | null>(null);
  const [viewing, setViewing] = useState<'found' | 'report' | null>(null);

  const openCases = recoveryCases.filter((c) => c.state === 'awaiting-decision' || c.state === 'approved');
  const awaiting = openCases.filter((c) => c.state === 'awaiting-decision');
  const approved = openCases.filter((c) => c.state === 'approved');

  useEffect(() => {
    if (!caseId && openCases.length > 0) {
      navigate(`/staff/handover-queue/${openCases[0].id}`, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caseId, openCases.length]);

  useEffect(() => {
    if (!deciding || !caseId) return;
    const timer = setTimeout(() => {
      if (deciding === 'approve') {
        approveHandover(caseId);
        toast.success('Handover approved — claimant notified.');
        // Case becomes 'approved' — stay on it so "Record handover" shows next.
        setDeciding(null);
      } else if (deciding === 'reject') {
        rejectHandover(caseId);
        toast('Handover rejected — claimant notified.');
        setDeciding(null);
        navigate('/staff/handover-queue');
      } else {
        recordHandover(caseId);
        toast.success('Handover recorded — case closed.');
        setDeciding(null);
        navigate('/staff/handover-queue');
      }
    }, FETCH_DELAY_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deciding, caseId]);

  if (loading) return <LoadingBlock label="Loading handover queue…" />;

  if (openCases.length === 0) {
    return (
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Handover Queue</h1>
        <p className="mt-4 text-sm text-muted-foreground">Nothing awaiting a decision right now.</p>
      </div>
    );
  }
  if (!caseId) return null;

  const current = recoveryCases.find((c) => c.id === caseId);
  if (!current) return <Navigate to="/staff/handover-queue" replace />;

  const foundItem = foundItems.find((f) => f.id === current.foundItemId);
  const report = lostReports.find((r) => r.id === current.lostReportId);
  const claimant = users.find((u) => u.id === report?.claimantId);
  const match = rankedMatches.find(
    (m) => m.foundItemId === current.foundItemId && m.lostReportId === current.lostReportId,
  );
  const session = current.verificationSessionId
    ? verificationSessions.find((s) => s.id === current.verificationSessionId)
    : undefined;

  const renderCaseRow = (c: (typeof recoveryCases)[number]) => {
    const fi = foundItems.find((f) => f.id === c.foundItemId);
    const lr = lostReports.find((r) => r.id === c.lostReportId);
    const cl = users.find((u) => u.id === lr?.claimantId);
    const m = rankedMatches.find((rm) => rm.foundItemId === c.foundItemId && rm.lostReportId === c.lostReportId);
    return (
      <button
        key={c.id}
        type="button"
        onClick={() => navigate(`/staff/handover-queue/${c.id}`)}
        className={`flex w-full items-start gap-3 rounded-2xl px-3 py-2.5 text-left ${
          c.id === caseId ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
        }`}
      >
        <div className="size-9 shrink-0">
          <ItemThumb itemType={fi?.itemType ?? ''} unlockedPhoto={fi?.photo} />
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium">{cl?.name ?? 'Unknown claimant'}</p>
          <p className={`text-xs ${c.id === caseId ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>
            {fi?.itemType} {m ? `· ${m.matchConfidence}% match` : ''}
          </p>
        </div>
      </button>
    );
  };

  return (
    <div className="flex h-full gap-6">
      <div className="w-72 shrink-0">
        <h1 className="text-lg font-semibold text-foreground">Handover Queue</h1>
        <p className="text-xs text-muted-foreground">
          {awaiting.length} pending · {approved.length} approved
        </p>

        {awaiting.length > 0 && (
          <>
            <p className="mt-4 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Awaiting decision
            </p>
            <div className="mt-1 flex flex-col gap-1">{awaiting.map(renderCaseRow)}</div>
          </>
        )}
        {approved.length > 0 && (
          <>
            <p className="mt-4 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Approved — ready to record
            </p>
            <div className="mt-1 flex flex-col gap-1">{approved.map(renderCaseRow)}</div>
          </>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="grid grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setViewing('found')}
            className="rounded-2xl bg-card p-4 text-left shadow-sm hover:bg-muted"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Found item</p>
            <div className="mt-2 flex items-center gap-3">
              <div className="size-10 shrink-0">
                <ItemThumb itemType={foundItem?.itemType ?? ''} unlockedPhoto={foundItem?.photo} />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">{foundItem?.itemType}</p>
                <p className="text-xs text-muted-foreground">
                  📍 {foundItem?.location} · Found {foundItem && new Date(foundItem.time).toLocaleDateString()}
                </p>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setViewing('report')}
            className="rounded-2xl bg-card p-4 text-left shadow-sm hover:bg-muted"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Claimant's report</p>
            <div className="mt-2 flex items-center gap-3">
              <div className="size-10 shrink-0">
                <ItemThumb itemType={report?.itemType ?? ''} unlockedPhoto={report?.photo} />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">{claimant?.name ?? 'Unknown claimant'}'s Report</p>
                <p className="text-xs text-muted-foreground">
                  📍 Lost at {report?.location} · {report && new Date(report.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </button>
        </div>

        {match && (
          <div className="mt-4 rounded-2xl bg-card p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Match confidence</span>
              <span className="font-medium text-foreground">{match.matchConfidence}%</span>
            </div>
            <Progress value={match.matchConfidence} className="mt-1 h-1.5" />
          </div>
        )}

        {session ? (
          <div className="mt-4 rounded-2xl bg-emerald-500/10 p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">Claimant Q&A</p>
              <p className="text-xs text-emerald-700/80 dark:text-emerald-400/80">
                {session.outcome === 'pass' ? `${session.questions.length}/${session.questions.length} correct` : 'Failed'}
              </p>
            </div>
            <div className="mt-2 flex flex-col gap-2">
              {session.questions.map((q, i) => {
                const answer = session.answers[i] ?? '—';
                const correct = answer.trim().toLowerCase() === q.expectedAnswer.trim().toLowerCase();
                return (
                  <div key={q.prompt} className="rounded-xl bg-card px-3 py-2">
                    <div className="flex items-start gap-2">
                      {correct ? (
                        <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <XCircle className="mt-0.5 size-3.5 shrink-0 text-destructive" />
                      )}
                      <div>
                        <p className="text-xs text-muted-foreground">{q.prompt}</p>
                        <p className="text-sm text-foreground">"{answer}"</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="mt-4 flex items-center gap-2 rounded-2xl bg-muted p-4 text-sm text-muted-foreground">
            <ShieldAlert className="size-4" />
            Released directly by staff — no verification session for this case.
          </div>
        )}

        <div className="mt-6 flex justify-end gap-2 border-t border-border pt-4">
          {current.state === 'awaiting-decision' && (
            <>
              <Button
                variant="outline"
                className="rounded-2xl border-destructive text-destructive hover:bg-destructive/10"
                disabled={!!deciding}
                onClick={() => setDeciding('reject')}
              >
                {deciding === 'reject' && <Loader2 className="size-4 animate-spin" />}
                Reject claim
              </Button>
              <Button className="rounded-2xl" disabled={!!deciding} onClick={() => setDeciding('approve')}>
                {deciding === 'approve' && <Loader2 className="size-4 animate-spin" />}
                Approve handover
              </Button>
            </>
          )}
          {current.state === 'approved' && (
            <Button className="rounded-2xl" disabled={!!deciding} onClick={() => setDeciding('record')}>
              {deciding === 'record' && <Loader2 className="size-4 animate-spin" />}
              Record handover
            </Button>
          )}
          {(current.state === 'rejected' || current.state === 'resolved') && (
            <p className="text-sm text-muted-foreground">This case is closed.</p>
          )}
        </div>
      </div>

      <RecordDetailModal
        open={viewing === 'found'}
        onOpenChange={(open) => !open && setViewing(null)}
        title={foundItem?.itemType ?? ''}
        itemType={foundItem?.itemType ?? ''}
        photo={foundItem?.photo}
        status={foundItem?.status ?? 'searching'}
        fields={
          foundItem
            ? [
                { label: 'Colour', value: foundItem.colour },
                { label: 'Brand or model', value: foundItem.brand || 'No brand' },
                { label: 'Distinctive details', value: foundItem.distinctiveDetails || '—' },
                { label: 'Location found', value: foundItem.location },
                { label: 'Date found', value: new Date(foundItem.time).toLocaleDateString() },
              ]
            : []
        }
      />

      <RecordDetailModal
        open={viewing === 'report'}
        onOpenChange={(open) => !open && setViewing(null)}
        title={report ? `${claimant?.name ?? 'Unknown claimant'}'s Report` : ''}
        subtitle={report?.itemType}
        itemType={report?.itemType ?? ''}
        photo={report?.photo}
        status={report?.status ?? 'filed'}
        fields={
          report
            ? [
                { label: 'Colour', value: report.colour },
                { label: 'Brand or model', value: report.brand || 'No brand' },
                { label: 'Distinctive details', value: report.distinctiveDetails || '—' },
                { label: 'Last seen', value: report.location },
                { label: 'Date lost', value: new Date(report.time).toLocaleDateString() },
              ]
            : []
        }
      />
    </div>
  );
}
