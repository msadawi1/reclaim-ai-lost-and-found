// The one shared in-memory store for all three roles (spec-general.md §5).
// In-memory only — resets to seed on refresh, no persistence. Any component
// in any role subtree that reads a slice re-renders live when it changes.
import { create } from 'zustand';
import type {
  AppNotification,
  FoundItemRecord,
  ItemAttributes,
  LostItemReport,
  NotificationKind,
  RankedMatch,
  RecoveryCase,
  User,
  UserStatus,
  VerificationQuestion,
  VerificationSession,
} from './types';
import {
  currentClaimantId,
  seedFoundItems,
  seedLostReports,
  seedNotifications,
  seedRankedMatches,
  seedRecoveryCases,
  seedUsers,
  seedVerificationSessions,
} from './seed';

const newId = (prefix: string) => `${prefix}-${crypto.randomUUID()}`;

// Fixed distractor pools for scripted multiple-choice verification questions
// (spec-general.md §6 — pre-written questions with expected answers).
//
// IMPORTANT: questions may only test fields the disclosure rule actually hides
// pre-verification (colour, brand, distinctiveDetails — spec-general.md §11).
// itemType and location are shown to the claimant before verification (browse,
// ranked match cards), so an itemType/location question would just ask the
// claimant to read back public info, not prove ownership. Never add a question
// sourced from itemType or location.
const COLOUR_DISTRACTORS = ['Black', 'White', 'Grey', 'Blue', 'Red', 'Green'];
const BRAND_DISTRACTORS = ['Apple', 'Samsung', 'Dell', 'HP', 'Herschel', 'Nike', 'Adidas', 'Sony'];
const MARK_DISTRACTORS = [
  'No visible marks',
  'A cracked corner',
  'A name tag sewn on',
  'A sticker on the front',
  'A dent on one side',
];

/** Builds a shuffled multiple-choice option list containing the correct answer. */
function buildOptions(correct: string, pool: string[]): string[] {
  const distractors = pool.filter((p) => normalize(p) !== normalize(correct)).slice(0, 3);
  const options = [correct, ...distractors];
  // Simple shuffle — order doesn't need to be deterministic, this is scripted demo data.
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  return options;
}

/** Fallback scripted questions for a found item that has none seeded yet. */
function defaultQuestionsFor(item: FoundItemRecord): VerificationQuestion[] {
  return [
    {
      prompt: `What colour is the ${item.itemType.toLowerCase()}?`,
      expectedAnswer: item.colour.toLowerCase(),
      options: buildOptions(item.colour, COLOUR_DISTRACTORS),
    },
    {
      prompt: `What brand is the ${item.itemType.toLowerCase()}?`,
      expectedAnswer: item.brand.toLowerCase(),
      options: buildOptions(item.brand, BRAND_DISTRACTORS),
    },
    {
      prompt: `What distinctive mark does the ${item.itemType.toLowerCase()} have?`,
      expectedAnswer: item.distinctiveDetails.toLowerCase(),
      options: buildOptions(item.distinctiveDetails, MARK_DISTRACTORS),
    },
  ];
}

const normalize = (s: string) => s.trim().toLowerCase();

// A lost report only counts as "matched" on the status tracker once a
// candidate crosses this confidence — a weak/low candidate stays 'searching'
// (spec-general.md §7).
const MATCHED_CONFIDENCE_THRESHOLD = 50;

// Scripted match-confidence formula for a newly registered found item
// (spec-staff.md — "matching against existing lost-item reports runs in the
// background, scripted, instant"; spec-general.md §6 — "no real similarity
// computed"). Deliberately simple: same item type is required to match at
// all, location/colour agreement just nudges the fixed score up.
function scriptedConfidence(found: ItemAttributes, lost: ItemAttributes): number {
  let score = 50;
  if (normalize(found.location) === normalize(lost.location)) score += 20;
  if (normalize(found.colour) === normalize(lost.colour)) score += 10;
  return Math.min(score, 90);
}

interface StoreState {
  users: User[];
  foundItems: FoundItemRecord[];
  lostReports: LostItemReport[];
  rankedMatches: RankedMatch[];
  verificationSessions: VerificationSession[];
  recoveryCases: RecoveryCase[];
  notifications: AppNotification[];
  currentClaimantId: string;
  /**
   * Presenter-only reveal switch (not a real feature of the system — a demo aid).
   * When on, disclosure-hidden details are shown in every role via <DebugReveal>
   * so the prototype can be presented correctly without guessing. Never weakens
   * the real disclosure rule (spec-general.md §11) when off.
   */
  presenterMode: boolean;

  addLostItemReport: (input: ItemAttributes & { photo?: string; suggestionAnswers?: Record<string, string> }) => LostItemReport;
  addFoundItemRecord: (staffId: string, input: ItemAttributes & { photo: string }) => FoundItemRecord;

  startVerification: (lostReportId: string, foundItemId: string) => VerificationSession;
  answerVerification: (sessionId: string, answers: string[]) => VerificationSession;
  confirmOwnership: (sessionId: string) => void;
  denyOwnership: (sessionId: string) => void;

  directRelease: (foundItemId: string, lostReportId: string) => RecoveryCase;
  confirmDirectRelease: (caseId: string) => void;
  denyDirectRelease: (caseId: string) => void;
  approveHandover: (caseId: string) => void;
  rejectHandover: (caseId: string) => void;
  recordHandover: (caseId: string) => void;

  createStaffAccount: (input: { name: string; email: string }) => User;
  setUserStatus: (userId: string, status: UserStatus) => void;
  deleteReport: (reportId: string) => { ok: true } | { ok: false; message: string };

  pushNotification: (userId: string, kind: NotificationKind, message: string) => void;
  markNotificationRead: (notificationId: string) => void;

  togglePresenterMode: () => void;
}

export const useStore = create<StoreState>((set, get) => ({
  users: seedUsers,
  foundItems: seedFoundItems,
  lostReports: seedLostReports,
  rankedMatches: seedRankedMatches,
  verificationSessions: seedVerificationSessions,
  recoveryCases: seedRecoveryCases,
  notifications: seedNotifications,
  currentClaimantId,
  presenterMode: false,

  addLostItemReport: (input) => {
    const report: LostItemReport = {
      ...input,
      id: newId('lost'),
      claimantId: get().currentClaimantId,
      status: 'searching',
      createdAt: new Date().toISOString(),
    };
    set((state) => ({ lostReports: [...state.lostReports, report] }));
    return report;
  },

  addFoundItemRecord: (staffId, input) => {
    const record: FoundItemRecord = {
      ...input,
      id: newId('found'),
      staffId,
      status: 'searching',
      // Faked extraction (spec-general.md §6): reuse the entered/attached attributes.
      scriptedAttributes: { itemType: input.itemType, colour: input.colour, brand: input.brand },
      createdAt: new Date().toISOString(),
    };
    // Scripted matching "runs in the background" on submit (spec-staff.md):
    // one RankedMatch per non-resolved lost report sharing the same item
    // type. No match at all if nothing shares the type — a real, empty
    // outcome is a valid scripted result, not a bug.
    const newMatches: RankedMatch[] = get()
      .lostReports.filter((r) => r.status !== 'resolved' && normalize(r.itemType) === normalize(record.itemType))
      .map((r) => ({
        id: newId('match'),
        foundItemId: record.id,
        lostReportId: r.id,
        matchConfidence: scriptedConfidence(record, r),
      }));
    // A report still just 'searching' moves to 'matched' the moment a
    // candidate crosses the threshold — a weak candidate leaves it as-is.
    const promotedReportIds = new Set(
      newMatches.filter((m) => m.matchConfidence >= MATCHED_CONFIDENCE_THRESHOLD).map((m) => m.lostReportId),
    );
    set((state) => ({
      foundItems: [...state.foundItems, record],
      rankedMatches: [...state.rankedMatches, ...newMatches],
      lostReports: state.lostReports.map((r) =>
        promotedReportIds.has(r.id) && r.status === 'searching' ? { ...r, status: 'matched' } : r,
      ),
    }));
    return record;
  },

  startVerification: (lostReportId, foundItemId) => {
    const existing = get().verificationSessions.find(
      (s) => s.lostReportId === lostReportId && s.foundItemId === foundItemId,
    );
    if (existing && !existing.closed) return existing;

    const foundItem = get().foundItems.find((f) => f.id === foundItemId);
    const session: VerificationSession = {
      id: newId('verify'),
      lostReportId,
      foundItemId,
      questions: foundItem ? defaultQuestionsFor(foundItem) : [],
      answers: [],
      outcome: 'pending',
      closed: false,
    };
    set((state) => ({ verificationSessions: [...state.verificationSessions, session] }));
    return session;
  },

  answerVerification: (sessionId, answers) => {
    let updated: VerificationSession | undefined;
    set((state) => ({
      verificationSessions: state.verificationSessions.map((s) => {
        if (s.id !== sessionId) return s;
        const pass = s.questions.every((q, i) => normalize(answers[i] ?? '') === normalize(q.expectedAnswer));
        updated = { ...s, answers, outcome: pass ? 'pass' : 'fail', closed: !pass };
        return updated;
      }),
    }));
    if (!updated) throw new Error(`Verification session ${sessionId} not found`);
    return updated;
  },

  confirmOwnership: (sessionId) => {
    const session = get().verificationSessions.find((s) => s.id === sessionId);
    if (!session || session.outcome !== 'pass') return;

    const recoveryCase: RecoveryCase = {
      id: newId('case'),
      origin: 'claimant-verified',
      lostReportId: session.lostReportId,
      foundItemId: session.foundItemId,
      verificationSessionId: session.id,
      state: 'awaiting-decision',
      createdAt: new Date().toISOString(),
    };
    const foundItem = get().foundItems.find((f) => f.id === session.foundItemId);
    set((state) => ({
      recoveryCases: [...state.recoveryCases, recoveryCase],
      // 'verified' is claimant-facing: they passed verification and
      // confirmed ownership. The found item has no such distinction —
      // staff just sees it as 'matched' the same as any other pairing.
      lostReports: state.lostReports.map((r) => (r.id === session.lostReportId ? { ...r, status: 'verified' } : r)),
      foundItems: state.foundItems.map((f) => (f.id === session.foundItemId ? { ...f, status: 'matched' } : f)),
    }));
    const staff = get().users.find((u) => u.role === 'staff');
    if (staff) {
      get().pushNotification(
        staff.id,
        'awaiting-review',
        `A verification session for the ${foundItem?.itemType ?? 'item'} was completed and awaits your review.`,
      );
    }
  },

  denyOwnership: (sessionId) => {
    set((state) => ({
      verificationSessions: state.verificationSessions.map((s) =>
        s.id === sessionId ? { ...s, closed: true } : s,
      ),
    }));
  },

  directRelease: (foundItemId, lostReportId) => {
    const recoveryCase: RecoveryCase = {
      id: newId('case'),
      origin: 'direct-release',
      lostReportId,
      foundItemId,
      state: 'awaiting-decision',
      createdAt: new Date().toISOString(),
    };
    set((state) => ({
      recoveryCases: [...state.recoveryCases, recoveryCase],
      foundItems: state.foundItems.map((f) => (f.id === foundItemId ? { ...f, status: 'matched' } : f)),
      // Report stays 'matched' — the claimant still owes their own confirm/deny
      // step (confirmDirectRelease/denyDirectRelease below) before this becomes
      // 'verified'. The recovery case enters the handover queue immediately
      // regardless (spec-staff.md §27); the two run in parallel.
      lostReports: state.lostReports.map((r) => (r.id === lostReportId ? { ...r, status: 'matched' } : r)),
    }));
    const report = get().lostReports.find((r) => r.id === lostReportId);
    if (report) {
      get().pushNotification(
        report.claimantId,
        'details-ready',
        'Staff released a match for your report — details are ready to review.',
      );
    }
    return recoveryCase;
  },

  // Claimant's confirm step for a direct-release case — the "is this mine?"
  // half of verification, without the scripted questions. The recovery case
  // already exists (created at release time); this only updates the
  // claimant-facing report status and notifies staff it's been acknowledged.
  confirmDirectRelease: (caseId) => {
    const recoveryCase = get().recoveryCases.find((c) => c.id === caseId);
    if (!recoveryCase || recoveryCase.origin !== 'direct-release' || recoveryCase.state !== 'awaiting-decision') {
      return;
    }
    set((state) => ({
      lostReports: state.lostReports.map((r) =>
        r.id === recoveryCase.lostReportId ? { ...r, status: 'verified' } : r,
      ),
    }));
    const foundItem = get().foundItems.find((f) => f.id === recoveryCase.foundItemId);
    const staff = get().users.find((u) => u.role === 'staff');
    if (staff) {
      get().pushNotification(
        staff.id,
        'awaiting-review',
        `The claimant confirmed ownership of the released ${foundItem?.itemType ?? 'item'} — still awaiting your decision.`,
      );
    }
  },

  // Claimant's deny step for a direct-release case — reverts the pairing
  // instead of permanently closing it (unlike a failed verification session),
  // since staff can re-release to a different candidate later.
  denyDirectRelease: (caseId) => {
    const recoveryCase = get().recoveryCases.find((c) => c.id === caseId);
    if (!recoveryCase || recoveryCase.origin !== 'direct-release' || recoveryCase.state !== 'awaiting-decision') {
      return;
    }
    set((state) => ({
      recoveryCases: state.recoveryCases.filter((c) => c.id !== caseId),
      lostReports: state.lostReports.map((r) =>
        r.id === recoveryCase.lostReportId ? { ...r, status: 'matched' } : r,
      ),
    }));
  },

  approveHandover: (caseId) => {
    const recoveryCase = get().recoveryCases.find((c) => c.id === caseId);
    if (!recoveryCase) return;
    set((state) => ({
      recoveryCases: state.recoveryCases.map((c) => (c.id === caseId ? { ...c, state: 'approved' } : c)),
      // Approved means the item is sitting at the security office awaiting
      // the claimant — both sides of the pairing move to 'approved'
      // together, same cross-entity sync as the matched/resolved transitions.
      lostReports: state.lostReports.map((r) =>
        r.id === recoveryCase.lostReportId ? { ...r, status: 'approved' } : r,
      ),
      foundItems: state.foundItems.map((f) =>
        f.id === recoveryCase.foundItemId ? { ...f, status: 'approved' } : f,
      ),
    }));
    const report = get().lostReports.find((r) => r.id === recoveryCase.lostReportId);
    if (report) {
      get().pushNotification(report.claimantId, 'ready-for-collection', 'Your item is ready for collection.');
    }
  },

  rejectHandover: (caseId) => {
    const recoveryCase = get().recoveryCases.find((c) => c.id === caseId);
    if (!recoveryCase) return;
    set((state) => ({
      recoveryCases: state.recoveryCases.map((c) => (c.id === caseId ? { ...c, state: 'rejected' } : c)),
      // Rejected pairing reverts both sides to searching — neither is actually
      // resolved, so they must re-enter the pool instead of staying stuck at
      // 'matched' forever (spec-general.md §5 — cross-entity state must stay
      // in sync, not drift once a handover doesn't go through).
      lostReports: state.lostReports.map((r) =>
        r.id === recoveryCase.lostReportId ? { ...r, status: 'searching' } : r,
      ),
      foundItems: state.foundItems.map((f) =>
        f.id === recoveryCase.foundItemId ? { ...f, status: 'searching' } : f,
      ),
    }));
    const report = get().lostReports.find((r) => r.id === recoveryCase.lostReportId);
    if (report) {
      get().pushNotification(report.claimantId, 'rejected', 'Your handover was rejected by staff.');
    }
  },

  recordHandover: (caseId) => {
    const recoveryCase = get().recoveryCases.find((c) => c.id === caseId);
    if (!recoveryCase) return;
    set((state) => ({
      recoveryCases: state.recoveryCases.map((c) => (c.id === caseId ? { ...c, state: 'resolved' } : c)),
      lostReports: state.lostReports.map((r) =>
        r.id === recoveryCase.lostReportId ? { ...r, status: 'resolved' } : r,
      ),
      foundItems: state.foundItems.map((f) =>
        f.id === recoveryCase.foundItemId ? { ...f, status: 'resolved' } : f,
      ),
    }));
  },

  createStaffAccount: (input) => {
    const staff: User = {
      id: newId('user'),
      role: 'staff',
      name: input.name,
      email: input.email,
      status: 'active',
    };
    set((state) => ({ users: [...state.users, staff] }));
    return staff;
  },

  setUserStatus: (userId, status) => {
    set((state) => ({
      users: state.users.map((u) => (u.id === userId ? { ...u, status } : u)),
    }));
  },

  deleteReport: (reportId) => {
    const report = get().lostReports.find((r) => r.id === reportId);
    if (!report) return { ok: false, message: 'Report not found.' };
    if (report.status === 'resolved') {
      return { ok: false, message: 'Resolved reports are retained for record-keeping and cannot be deleted.' };
    }
    set((state) => ({ lostReports: state.lostReports.filter((r) => r.id !== reportId) }));
    return { ok: true };
  },

  pushNotification: (userId, kind, message) => {
    const notification: AppNotification = {
      id: newId('notif'),
      userId,
      kind,
      message,
      read: false,
      createdAt: new Date().toISOString(),
    };
    set((state) => ({ notifications: [...state.notifications, notification] }));
  },

  markNotificationRead: (notificationId) => {
    set((state) => ({
      notifications: state.notifications.map((n) => (n.id === notificationId ? { ...n, read: true } : n)),
    }));
  },

  togglePresenterMode: () => {
    set((state) => ({ presenterMode: !state.presenterMode }));
  },
}));
