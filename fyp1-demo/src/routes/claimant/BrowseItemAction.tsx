// Intermediate screen shown after tapping a found item in the browsing grid
// (spec-claimant.md — manual browsing). Disclosure rule (spec-general.md
// §11) still applies: only item type and found location are shown here.
// Offers two ways forward: file a lost-item report (prefilling the known
// fields), or skip straight to a verification session against this exact
// item once a report is filed — bypassing the ranked match list.
import { Navigate, useNavigate, useParams } from 'react-router';
import { ShieldAlert, ShieldX } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { ScreenHeader } from '@/components/claimant/ScreenHeader';
import { ItemThumb } from '@/components/shared/ItemThumb';
import { DebugReveal } from '@/components/DebugReveal';

export function BrowseItemAction() {
  const { foundItemId } = useParams<{ foundItemId: string }>();
  const navigate = useNavigate();

  const foundItems = useStore((s) => s.foundItems);
  const lostReports = useStore((s) => s.lostReports);
  const verificationSessions = useStore((s) => s.verificationSessions);
  const currentClaimantId = useStore((s) => s.currentClaimantId);

  const item = foundItems.find((f) => f.id === foundItemId);
  if (!item) return <Navigate to="/claimant/browse" replace />;

  // A claimant who already failed verification against this found item
  // (on any of their own reports) is disqualified from trying it again —
  // filing a new report can't reopen that pairing.
  const disqualified = verificationSessions.some(
    (s) =>
      s.foundItemId === item.id &&
      s.closed &&
      s.outcome === 'fail' &&
      lostReports.find((r) => r.id === s.lostReportId)?.claimantId === currentClaimantId,
  );

  const goToReport = (directVerify: boolean) => {
    navigate('/claimant/report', {
      state: {
        itemType: item.itemType,
        location: item.location,
        directVerifyFoundItemId: directVerify ? item.id : undefined,
      },
    });
  };

  return (
    <div className="flex h-full flex-col overflow-y-auto pb-6">
      <ScreenHeader title="Found item" back={{ label: 'Browse', to: '/claimant/browse' }} />

      <div className="px-6 pt-2">
        <div className="flex items-center gap-3 rounded-2xl bg-card p-3 shadow-sm">
          <div className="size-14 shrink-0">
            <ItemThumb itemType={item.itemType} />
          </div>
          <div>
            <p className="font-medium text-foreground">{item.itemType}</p>
            <p className="text-xs text-muted-foreground">📍 {item.location}</p>
          </div>
        </div>
        <DebugReveal label="hidden until verified">
          <p>Colour: {item.colour}</p>
          <p>Brand: {item.brand}</p>
          <p>Details: {item.distinctiveDetails}</p>
        </DebugReveal>

        <p className="mt-4 text-sm text-muted-foreground">Think this is yours? Choose how to proceed.</p>

        <button
          type="button"
          onClick={() => goToReport(false)}
          className="mt-4 flex w-full items-center justify-between rounded-2xl bg-card px-4 py-3.5 text-left shadow-sm"
        >
          <span>
            <span className="block text-sm font-medium text-foreground">File a report</span>
            <span className="block text-xs text-muted-foreground">
              Report your loss — type and location are filled in for you
            </span>
          </span>
          <span className="text-muted-foreground">→</span>
        </button>

        {disqualified ? (
          <div className="mt-3 flex items-start gap-2 rounded-2xl border border-destructive/30 bg-destructive/10 p-3.5 text-xs text-destructive">
            <ShieldX className="mt-0.5 size-4 shrink-0" />
            <span>
              You already failed verification for this item. That pairing is closed and cannot be retried.
            </span>
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={() => goToReport(true)}
              className="mt-3 flex w-full items-center justify-between rounded-2xl border border-border px-4 py-3.5 text-left"
            >
              <span>
                <span className="block text-sm font-medium text-foreground">Verify this item directly</span>
                <span className="block text-xs text-muted-foreground">
                  Skip the match list — file your report, then verify against this item right away
                </span>
              </span>
              <span className="text-muted-foreground">→</span>
            </button>
            <div className="mt-2 flex items-start gap-2 rounded-2xl bg-muted px-3 py-2 text-xs text-muted-foreground">
              <ShieldAlert className="mt-0.5 size-3.5 shrink-0" />
              <span>Failing this verification permanently disqualifies you from retrying it on this item.</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
