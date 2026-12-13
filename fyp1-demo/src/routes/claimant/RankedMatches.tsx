// Ranked match list for one lost-item report (spec-claimant.md). Disclosure
// rule (spec-general.md §11): candidates show item type, found location, and
// match confidence only — full details stay behind verification.
import { Navigate, useNavigate, useParams } from 'react-router';
import { Lock } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { ScreenHeader } from '@/components/claimant/ScreenHeader';
import { ItemThumb } from '@/components/shared/ItemThumb';
import { DebugReveal } from '@/components/DebugReveal';
import { LoadingBlock } from '@/components/claimant/LoadingBlock';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useSimulatedLoad } from '@/lib/useSimulatedLoad';

export function RankedMatches() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const currentClaimantId = useStore((s) => s.currentClaimantId);
  const lostReports = useStore((s) => s.lostReports);
  const foundItems = useStore((s) => s.foundItems);
  const rankedMatches = useStore((s) => s.rankedMatches);
  const verificationSessions = useStore((s) => s.verificationSessions);
  const recoveryCases = useStore((s) => s.recoveryCases);

  const report = lostReports.find((r) => r.id === id && r.claimantId === currentClaimantId);
  const loading = useSimulatedLoad(undefined, [id]);
  if (!report) return <Navigate to="/claimant" replace />;

  if (loading) {
    return (
      <div className="flex h-full flex-col overflow-y-auto pb-6">
        <ScreenHeader title="Matches" back={{ label: 'Report', to: `/claimant/reports/${report.id}` }} />
        <LoadingBlock label="Finding possible matches…" />
      </div>
    );
  }

  const candidates = rankedMatches
    .filter((m) => m.lostReportId === report.id)
    .map((m) => ({ match: m, foundItem: foundItems.find((f) => f.id === m.foundItemId) }))
    .filter((c) => c.foundItem)
    .sort((a, b) => b.match.matchConfidence - a.match.matchConfidence);

  return (
    <div className="flex h-full flex-col overflow-y-auto pb-6">
      <ScreenHeader title="Matches" back={{ label: 'Report', to: `/claimant/reports/${report.id}` }} />

      <div className="px-6 pt-2">
        <h2 className="text-xl font-semibold text-foreground">Possible matches</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Ranked by how closely each item matches what you described. Tap a card to start verification.
        </p>

        <div className="mt-3 rounded-xl bg-muted px-3 py-2 text-xs text-muted-foreground">
          <Lock className="mr-1 inline size-3" />
          Item photos and full details are only revealed after you verify your identity.
        </div>

        <div className="mt-4 flex flex-col gap-3">
          {candidates.map(({ match, foundItem }) => {
            if (!foundItem) return null;
            const session = verificationSessions.find(
              (s) => s.lostReportId === report.id && s.foundItemId === foundItem.id,
            );
            const closed = session?.closed && session.outcome === 'fail';
            const denied = session?.closed && session.outcome !== 'fail' && session.outcome !== 'pending';
            const awaitingDecision =
              session?.outcome === 'pass' &&
              recoveryCases.some((c) => c.verificationSessionId === session.id);
            const passedNotYetActed = session?.outcome === 'pass' && !awaitingDecision;

            return (
              <div key={match.id} className="rounded-2xl bg-card p-4 shadow-sm">
                <div className="flex items-start gap-3">
                  <div className="size-10 shrink-0">
                    <ItemThumb itemType={foundItem.itemType} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-foreground">{foundItem.itemType}</p>
                      <Badge variant={match.matchConfidence >= 70 ? 'default' : 'secondary'}>
                        {match.matchConfidence >= 70 ? 'High match' : 'Possible match'}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">📍 {foundItem.location}</p>
                  </div>
                </div>

                <div className="mt-3">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Match confidence</span>
                    <span className="font-medium text-foreground">{match.matchConfidence}%</span>
                  </div>
                  <Progress value={match.matchConfidence} className="mt-1 h-1.5" />
                </div>

                <DebugReveal label="hidden until verified">
                  <p>Colour: {foundItem.colour}</p>
                  <p>Brand: {foundItem.brand}</p>
                  <p>Details: {foundItem.distinctiveDetails}</p>
                </DebugReveal>

                <div className="mt-3 flex items-center justify-between">
                  {closed && <span className="text-xs text-destructive">🔒 Match closed — cannot retry</span>}
                  {denied && <span className="text-xs text-muted-foreground">Not your item — closed</span>}
                  {awaitingDecision && (
                    <span className="text-xs text-primary">Verified — awaiting staff decision</span>
                  )}
                  {!closed && !denied && (
                    <Button
                      size="sm"
                      variant={passedNotYetActed ? 'default' : 'outline'}
                      className="ml-auto rounded-xl"
                      onClick={() => navigate(`/claimant/verify/${report.id}/${foundItem.id}`)}
                    >
                      {passedNotYetActed ? 'Continue' : 'Verify to unlock'}
                    </Button>
                  )}
                </div>
              </div>
            );
          })}

          {candidates.length === 0 && (
            <p className="rounded-2xl border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
              No candidates yet — check back soon.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
