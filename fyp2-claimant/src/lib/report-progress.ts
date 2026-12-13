import type { ClaimantEvent, LostItemReportSummary } from '@/data/types';

export type Tone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger';

/** Tracker steps. Both verification and staff direct release pass through "Details released". */
export const PROGRESS_STEPS = ['Reported', 'Matched', 'Details released', 'Ready to collect'] as const;

export type ReportProgress = {
  /** Short status for screen readers. */
  label: string;
  /** Optimistic headline shown on the card. */
  headline: string;
  message: string;
  tone: Tone;
  /** Index into PROGRESS_STEPS of the last completed step. */
  step: number;
  actionLabel?: string;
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
        actionLabel: 'Continue verification',
        readyToCollect: false,
      };
    case 'detailsReleased':
      return {
        label: 'Details released',
        headline: 'Details unlocked',
        message: 'Check them and confirm the item is yours.',
        tone: 'accent',
        step: 2,
        actionLabel: 'Review details',
        readyToCollect: false,
      };
    case 'awaitingStaffReview':
      return {
        label: 'Waiting for staff review',
        headline: 'Nearly back with you',
        message: 'Security staff are reviewing your claim. We will email you.',
        tone: 'warning',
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
        actionLabel: 'View report',
        readyToCollect: false,
      };
    case 'verificationFailed':
      return {
        label: 'Verification not passed',
        headline: 'Still searching',
        message: 'That match did not pass verification. We keep looking for others.',
        tone: 'neutral',
        step: 0,
        actionLabel: 'View report',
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
      actionLabel: 'Review matches',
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
