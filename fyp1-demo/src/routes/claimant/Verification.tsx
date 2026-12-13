// Verification session (spec-claimant.md): scripted multiple-choice
// questions answered one at a time. Fail closes this exact pairing
// permanently; pass releases full details, photo, and collection info,
// then the claimant confirms or denies ownership. Every store-touching step
// (starting the session, submitting answers, confirming/denying) simulates
// ~1s of network latency (spec-general.md §6).
import { useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { ChevronLeft, ShieldCheck, ShieldX, ThumbsDown, ThumbsUp } from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '@/store/useStore';
import { ScreenHeader } from '@/components/claimant/ScreenHeader';
import { ItemThumb } from '@/components/shared/ItemThumb';
import { DebugReveal } from '@/components/DebugReveal';
import { LoadingBlock } from '@/components/claimant/LoadingBlock';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { FETCH_DELAY_MS } from '@/lib/useSimulatedLoad';

export function Verification() {
  const { lostReportId, foundItemId } = useParams<{ lostReportId: string; foundItemId: string }>();
  const navigate = useNavigate();

  const lostReports = useStore((s) => s.lostReports);
  const foundItems = useStore((s) => s.foundItems);
  const verificationSessions = useStore((s) => s.verificationSessions);
  const recoveryCases = useStore((s) => s.recoveryCases);
  const startVerification = useStore((s) => s.startVerification);
  const answerVerification = useStore((s) => s.answerVerification);
  const confirmOwnership = useStore((s) => s.confirmOwnership);
  const denyOwnership = useStore((s) => s.denyOwnership);
  const confirmDirectRelease = useStore((s) => s.confirmDirectRelease);
  const denyDirectRelease = useStore((s) => s.denyDirectRelease);

  const report = lostReports.find((r) => r.id === lostReportId);
  const foundItem = foundItems.find((f) => f.id === foundItemId);

  // A direct release skips the scripted-questions half of verification
  // entirely — only the "is this mine?" confirm/deny step applies. Detected
  // by an open direct-release case for this exact pairing.
  const directCase = recoveryCases.find(
    (c) =>
      c.origin === 'direct-release' &&
      c.lostReportId === lostReportId &&
      c.foundItemId === foundItemId &&
      c.state === 'awaiting-decision',
  );
  const directMode = !!directCase;

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [starting, setStarting] = useState(!directMode);
  const [step, setStep] = useState(0);
  const [selections, setSelections] = useState<string[]>([]);
  const [checking, setChecking] = useState(false);
  const [deciding, setDeciding] = useState<'confirm' | 'deny' | null>(null);

  // Starting a session simulates a short API call before questions appear —
  // idempotent, reuses an existing open session for this exact pairing.
  // Skipped entirely in direct mode — there's no Q&A session to start.
  useEffect(() => {
    if (!lostReportId || !foundItemId || directMode) return;
    setStarting(true);
    setStep(0);
    setSelections([]);
    const session = startVerification(lostReportId, foundItemId);
    const timer = setTimeout(() => {
      setSessionId(session.id);
      // If already answered (claimant navigated away mid-flow), jump straight
      // to the outcome instead of re-asking questions.
      if (session.outcome !== 'pending') setStep(session.questions.length);
      setStarting(false);
    }, FETCH_DELAY_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lostReportId, foundItemId, directMode]);

  // Submitting the final answer simulates the "checking your answers" call.
  useEffect(() => {
    if (!checking || !sessionId) return;
    const timer = setTimeout(() => {
      const updated = answerVerification(sessionId, selections);
      setChecking(false);
      setStep(updated.questions.length);
      if (updated.outcome === 'fail') toast.error('Verification unsuccessful.');
    }, FETCH_DELAY_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checking, sessionId]);

  // Confirming/denying ownership simulates notifying the security office.
  useEffect(() => {
    if (!deciding || !report) return;
    if (directMode && !directCase) return;
    if (!directMode && !sessionId) return;
    const timer = setTimeout(() => {
      if (directMode) {
        if (deciding === 'confirm') {
          confirmDirectRelease(directCase!.id);
          toast.success('Confirmed — staff will review your handover.');
        } else {
          denyDirectRelease(directCase!.id);
        }
        // Deny reverts the pairing instead of closing it (unlike a failed
        // verification session) — back to the report, not the match list.
        navigate(`/claimant/reports/${report.id}`);
        return;
      }
      if (deciding === 'confirm') {
        confirmOwnership(sessionId!);
        toast.success('Confirmed — staff will review your handover.');
        navigate(`/claimant/reports/${report.id}`);
      } else {
        denyOwnership(sessionId!);
        navigate(`/claimant/reports/${report.id}/matches`);
      }
    }, FETCH_DELAY_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deciding, sessionId, directMode]);

  const session = useMemo(
    () => verificationSessions.find((s) => s.id === sessionId),
    [verificationSessions, sessionId],
  );

  if (!report || !foundItem) return <Navigate to="/claimant" replace />;

  if (!directMode && (starting || !session)) {
    return (
      <div className="flex h-full flex-col overflow-y-auto pb-6">
        <ScreenHeader title="Verify" />
        <LoadingBlock label="Starting verification session…" />
      </div>
    );
  }

  const questions = session?.questions ?? [];
  const isOutcomeStep = directMode || step >= questions.length;

  if (!directMode && !isOutcomeStep) {
    if (checking) {
      return (
        <div className="flex h-full flex-col overflow-y-auto pb-6">
          <ScreenHeader title="Verify" />
          <LoadingBlock label="Checking your answers…" />
        </div>
      );
    }

    const question = questions[step];
    const selected = selections[step];

    const handleNext = () => {
      if (step + 1 < questions.length) {
        setStep(step + 1);
        return;
      }
      setChecking(true);
    };

    return (
      <div className="flex h-full flex-col overflow-y-auto pb-6">
        <ScreenHeader title="Verify" />
        <div className="px-6 pt-2">
          <div className="flex items-center gap-2 rounded-2xl bg-accent px-3 py-2">
            <ItemThumb itemType={foundItem.itemType} className="size-8 text-base" />
            <span className="text-sm font-medium text-foreground">Verifying {foundItem.itemType}</span>
          </div>

          <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
            <span>
              QUESTION {step + 1} OF {questions.length}
            </span>
            <span>{questions.length - step} left</span>
          </div>
          <div className="mt-1 h-1 w-full rounded-full bg-border">
            <div
              className="h-1 rounded-full bg-primary transition-all"
              style={{ width: `${((step + 1) / questions.length) * 100}%` }}
            />
          </div>

          <h2 className="mt-4 text-lg font-semibold text-foreground">{question.prompt}</h2>

          <RadioGroup
            value={selected ?? ''}
            onValueChange={(value) => {
              const next = [...selections];
              next[step] = value;
              setSelections(next);
            }}
            className="mt-4 gap-2"
          >
            {question.options.map((option) => (
              <Label
                key={option}
                className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3.5 text-sm font-normal has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary has-[[data-state=checked]]:text-primary-foreground"
              >
                <RadioGroupItem value={option} />
                {option}
              </Label>
            ))}
          </RadioGroup>

          <DebugReveal label="expected answer">{question.expectedAnswer}</DebugReveal>
        </div>

        <div className="mt-auto flex gap-2 px-6 pt-6">
          <Button
            variant="outline"
            className="rounded-2xl"
            disabled={step === 0}
            onClick={() => setStep(Math.max(0, step - 1))}
          >
            <ChevronLeft className="size-4" />
            Back
          </Button>
          <Button className="flex-1 rounded-2xl py-3.5" disabled={!selected} onClick={handleNext}>
            {step + 1 < questions.length ? 'Next question' : 'Submit answers'}
          </Button>
        </div>
      </div>
    );
  }

  if (!directMode && session?.outcome === 'fail') {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
        <div className="flex size-16 items-center justify-center rounded-full bg-muted">
          <ShieldX className="size-7 text-muted-foreground" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-foreground">Verification unsuccessful</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            The answers you gave don't match the details recorded for this item.
          </p>
        </div>
        <div className="flex w-full flex-col gap-2 text-xs text-muted-foreground">
          <div className="rounded-xl bg-muted px-3 py-2">🔒 No item details have been shared with you.</div>
          <div className="rounded-xl bg-muted px-3 py-2">🛡️ This match is now closed and cannot be retried.</div>
        </div>
        <Button
          className="w-full rounded-2xl py-3.5"
          onClick={() => navigate(`/claimant/reports/${report.id}/matches`)}
        >
          Back to match list
        </Button>
      </div>
    );
  }

  if (deciding) {
    return (
      <div className="flex h-full flex-col overflow-y-auto pb-6">
        <ScreenHeader title="Verify" />
        <LoadingBlock
          label={deciding === 'confirm' ? 'Notifying the security office…' : 'Closing this match…'}
        />
      </div>
    );
  }

  // Release full details. Claimant confirms or denies ownership — either
  // because they passed verification, or because staff released directly.
  // Guard against re-showing the confirm/deny buttons once already actioned:
  // in direct mode that's report.status leaving 'matched' (confirmed) or the
  // case disappearing (denied, then re-released — a new case, new URL visit
  // would find directMode true again so this only matters on a stale visit);
  // in verified mode it's the existing recovery-case lookup (confirmOwnership
  // doesn't set `closed`, so re-visiting must not allow a double-confirm).
  const alreadyActioned = session ? recoveryCases.some((c) => c.verificationSessionId === session.id) : false;
  const passedNotYetActed = directMode ? report.status === 'matched' : !session?.closed && !alreadyActioned;
  return (
    <div className="flex h-full flex-col overflow-y-auto pb-6">
      <ScreenHeader title="Verify" />
      <div className="px-6 pt-2">
        <div className="flex items-center gap-2 rounded-2xl bg-accent px-3 py-3 text-sm text-accent-foreground">
          <ShieldCheck className="size-4" />
          Verified — full details unlocked
        </div>

        <div className="mt-3 aspect-video w-full overflow-hidden rounded-2xl">
          <ItemThumb itemType={foundItem.itemType} unlockedPhoto={foundItem.photo} className="text-5xl" />
        </div>

        <div className="mt-3 divide-y divide-border rounded-2xl bg-card shadow-sm">
          <div className="px-4 py-3">
            <p className="text-xs text-muted-foreground">Full description</p>
            <p className="text-sm text-foreground">
              {foundItem.brand} {foundItem.itemType}, {foundItem.colour}. {foundItem.distinctiveDetails}
            </p>
          </div>
          <div className="px-4 py-3">
            <p className="text-xs text-muted-foreground">Location found</p>
            <p className="text-sm text-foreground">{foundItem.location}</p>
          </div>
          <div className="px-4 py-3">
            <p className="text-xs text-muted-foreground">Date found</p>
            <p className="text-sm text-foreground">{new Date(foundItem.time).toLocaleDateString()}</p>
          </div>
        </div>

        <div className="mt-3 rounded-2xl bg-accent p-4 text-sm">
          <p className="font-semibold text-accent-foreground">Where to collect</p>
          <p className="mt-1 text-accent-foreground/80">
            Bring your student ID and quote reference SO-{foundItem.id.toUpperCase()} at the security office.
          </p>
        </div>

        {passedNotYetActed ? (
          <>
            <p className="mt-4 text-center text-xs text-muted-foreground">
              Does this item match what you lost? Confirming will notify the security office to hold it for you.
            </p>
            <Button className="mt-3 w-full rounded-2xl py-3.5" onClick={() => setDeciding('confirm')}>
              <ThumbsUp className="size-4" />
              This is my item
            </Button>
            <Button
              variant="ghost"
              className="mt-2 w-full rounded-2xl"
              onClick={() => setDeciding('deny')}
            >
              <ThumbsDown className="size-4" />
              {directMode ? 'Not my item' : 'Not my item — back to matches'}
            </Button>
          </>
        ) : (
          <p className="mt-4 rounded-xl bg-muted px-3 py-2 text-center text-xs text-muted-foreground">
            Awaiting staff decision in the handover queue.
          </p>
        )}
      </div>
    </div>
  );
}
