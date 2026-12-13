// Domain types for the Reclaim prototype's single shared in-memory store.
// Terminology matches spec-general.md §7 exactly — do not rename.

export type UserRole = 'claimant' | 'staff' | 'admin';
export type UserStatus = 'active' | 'suspended' | 'banned';

export interface User {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  studentId?: string; // claimants only
  status: UserStatus;
}

// 'resolved' is a real terminal data state (blocks deletion, closes the
// case) but is deliberately not a StatusTracker stage — the claimant sees
// it as a separate "collected" indicator instead (spec-general.md §7).
export type ReportStatus = 'filed' | 'searching' | 'matched' | 'verified' | 'approved' | 'resolved';
export type FoundItemStatus = 'searching' | 'matched' | 'approved' | 'resolved';

/** Attributes shared by both a lost-item report and a found-item record. */
export interface ItemAttributes {
  itemType: string;
  colour: string;
  brand: string;
  location: string;
  time: string; // ISO date-time string
  distinctiveDetails: string;
}

export interface LostItemReport extends ItemAttributes {
  id: string;
  claimantId: string;
  status: ReportStatus;
  photo?: string; // data URI or asset path; optional for claimant reports
  /** Smart-suggestion answers collected when no photo is attached (spec-claimant.md). */
  suggestionAnswers?: Record<string, string>;
  createdAt: string;
}

export interface FoundItemRecord extends ItemAttributes {
  id: string;
  staffId: string;
  status: FoundItemStatus;
  photo: string; // mandatory for staff registration
  /** Faked vision-extraction output pre-filling the registration form (spec-general.md §6). */
  scriptedAttributes: Partial<ItemAttributes>;
  createdAt: string;
}

/** A scripted candidate pairing between a found item and a lost-item report. */
export interface RankedMatch {
  id: string;
  foundItemId: string;
  lostReportId: string;
  matchConfidence: number; // 0-100, scripted
}

export interface VerificationQuestion {
  prompt: string;
  expectedAnswer: string;
  /** Multiple-choice options shown to the claimant (includes the expected answer). */
  options: string[];
}

export type VerificationOutcome = 'pending' | 'pass' | 'fail';

export interface VerificationSession {
  id: string;
  foundItemId: string;
  lostReportId: string;
  questions: VerificationQuestion[]; // >= 3
  answers: string[];
  outcome: VerificationOutcome;
  /** Once failed, this exact pairing is permanently closed to the claimant. */
  closed: boolean;
}

export type HandoverOrigin = 'direct-release' | 'claimant-verified';
export type HandoverState = 'awaiting-decision' | 'approved' | 'rejected' | 'resolved';

/** A recovery case tracked in the staff handover queue. */
export interface RecoveryCase {
  id: string;
  origin: HandoverOrigin;
  lostReportId: string;
  foundItemId: string;
  verificationSessionId?: string; // present when origin = 'claimant-verified'
  state: HandoverState;
  createdAt: string;
}

export type NotificationKind =
  | 'match-found'
  | 'details-ready'
  | 'ready-for-collection'
  | 'rejected'
  | 'awaiting-review';

export interface AppNotification {
  id: string;
  userId: string;
  kind: NotificationKind;
  message: string;
  read: boolean;
  createdAt: string;
}
