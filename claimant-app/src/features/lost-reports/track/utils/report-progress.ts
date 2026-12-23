import type { CaseStatus, ClaimantEvent, LostItemReportSummary } from '@/shared/schemas/lost-report';

export type Tone = 'neutral' | 'accent' | 'success' | 'danger';

/** Where a card's call to action leads within the report. */
export type ReportSection = 'matches' | 'verification' | 'details' | 'overview';

export type ReportAction = { label: string; section: ReportSection };

/**
 * Tracker steps, in claimant language. "Details unlocked" is the claimant-facing
 * name for the detailsReleased case status (verification or staff direct release).
 */
export const PROGRESS_STEPS = ['Reported', 'Matched', 'Details unlocked', 'Ready to collect'] as const;

export type ReportProgress = {
  /** Short status for screen readers. */
  label: string;
  /** Optimistic headline shown on the card. */
  headline: string;
  message: string;
  tone: Tone;
  /** Index into PROGRESS_STEPS of the last completed step. */
  step: number;
  action?: ReportAction;
  readyToCollect: boolean;
  /** Milestone marker shown before the headline. */
  marker?: 'match' | 'ready';
};

function matchesText(count: number) {
  return count === 1 ? '1 possible match' : `${count} possible matches`;
}

export function describeReport(report: LostItemReportSummary): ReportProgress {
  const item = report.title.toLowerCase();

  switch (report.activeCase?.status) {
    case 'verificationPending':
      return {
        label: 'Verification in progress',
        headline: 'You’re almost there',
        message: 'Finish verification to unlock the details.',
        tone: 'accent',
        step: 1,
        action: { label: 'Continue verification', section: 'verification' },
        readyToCollect: false,
      };
    case 'detailsReleased':
      return {
        label: 'Details unlocked',
        headline: 'Details unlocked',
        message: 'Check them and confirm the item is yours.',
        tone: 'accent',
        step: 2,
        action: { label: 'Review details', section: 'details' },
        readyToCollect: false,
      };
    case 'awaitingStaffReview':
      return {
        label: 'Waiting for staff review',
        headline: 'Security is reviewing your claim',
        message: 'Nothing to do for now. We will email you when they decide.',
        tone: 'neutral',
        step: 2,
        readyToCollect: false,
      };
    case 'approved':
      return {
        label: 'Ready to collect',
        headline: 'Ready to collect',
        message: `Your ${item} is waiting for you.`,
        tone: 'success',
        step: 3,
        readyToCollect: true,
        marker: 'ready',
      };
    case 'rejected':
      return {
        label: 'Handover not approved',
        headline: 'Handover not approved',
        message: 'Open the report to see what happens next.',
        tone: 'danger',
        step: 2,
        action: { label: 'View report', section: 'overview' },
        readyToCollect: false,
      };
    case 'verificationFailed':
      return {
        label: 'Verification not passed',
        headline: 'Still searching',
        message: 'That match did not pass verification. We keep looking for others.',
        tone: 'neutral',
        step: 0,
        action: { label: 'View report', section: 'overview' },
        readyToCollect: false,
      };
    case 'claimantDeclined':
    case 'closed':
    case undefined:
      break;
  }

  if (report.status === 'matched' && report.matchCount > 0) {
    return {
      label: matchesText(report.matchCount),
      headline: matchesText(report.matchCount),
      message: 'Verify it’s yours to unlock photos and details.',
      tone: 'accent',
      step: 1,
      action: { label: 'Review matches', section: 'matches' },
      readyToCollect: false,
      marker: 'match',
    };
  }
  return {
    label: 'Searching',
    headline: 'We’re on the lookout',
    message: 'Every newly found item is checked against your report. We will email you on a match.',
    tone: 'neutral',
    step: 0,
    readyToCollect: false,
  };
}

export function unreadReportIds(events: ClaimantEvent[]): Set<string> {
  return new Set(events.filter((e) => !e.read).map((e) => e.reportId));
}

/** Most urgent first: what the claimant can act on now leads the home screen. */
const CASE_URGENCY: Partial<Record<CaseStatus, number>> = {
  approved: 0,
  detailsReleased: 1,
  verificationPending: 2,
  rejected: 4,
  awaitingStaffReview: 5,
  verificationFailed: 6,
};
const MATCHED_URGENCY = 3;
const SEARCHING_URGENCY = 7;

function urgencyOf(report: LostItemReportSummary): number {
  const caseUrgency = report.activeCase && CASE_URGENCY[report.activeCase.status];
  if (caseUrgency !== undefined) return caseUrgency;
  return report.status === 'matched' && report.matchCount > 0 ? MATCHED_URGENCY : SEARCHING_URGENCY;
}

export function sortByUrgency(reports: LostItemReportSummary[]): LostItemReportSummary[] {
  return [...reports].sort((a, b) => urgencyOf(a) - urgencyOf(b));
}
