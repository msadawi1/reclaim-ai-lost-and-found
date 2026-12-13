// Seed data — spec-general.md §8. Every dashboard must be non-empty and
// interlinked on load: found items in all three states, a linked report,
// a populated handover queue, a scripted verification session (>=3 Q/A),
// a resolved (non-deletable) report, an active (deletable) report, and
// users covering active/suspended claimants + one staff officer + the one admin.
import type {
  AppNotification,
  FoundItemRecord,
  LostItemReport,
  RankedMatch,
  RecoveryCase,
  User,
  VerificationSession,
} from './types';
import foundPhonePhoto from '../assets/found-items/cracked_back_black_iphone.webp';
import foundBackpackPhoto from '../assets/found-items/adidas_spiderman_sticker_black_backpack.avif';
import foundWatchPhoto from '../assets/found-items/digital_silver_casio_watch.avif';

export const seedUsers: User[] = [
  {
    id: 'user-admin-1',
    role: 'admin',
    name: 'Nur Aisyah',
    email: 'aisyah.admin@mmu.edu.my',
    status: 'active',
  },
  {
    id: 'user-staff-1',
    role: 'staff',
    name: 'Haris Rahman',
    email: 'haris.security@mmu.edu.my',
    status: 'active',
  },
  {
    id: 'user-claimant-1',
    role: 'claimant',
    name: 'Wei Ming Tan',
    email: 'weiming.tan@student.mmu.edu.my',
    studentId: '1211100001',
    status: 'active',
  },
  {
    id: 'user-claimant-2',
    role: 'claimant',
    name: 'Farah Iman',
    email: 'farah.iman@student.mmu.edu.my',
    studentId: '1211100002',
    status: 'suspended',
  },
  {
    id: 'user-claimant-3',
    role: 'claimant',
    name: 'Dinesh Kumar',
    email: 'dinesh.kumar@student.mmu.edu.my',
    studentId: '1211100003',
    status: 'active',
  },
];

/** The claimant interface always acts as this one fixed identity (spec-claimant.md). */
export const currentClaimantId = 'user-claimant-1';

export const seedFoundItems: FoundItemRecord[] = [
  {
    id: 'found-1',
    staffId: 'user-staff-1',
    itemType: 'Phone',
    colour: 'Black',
    brand: 'Apple',
    location: 'MMU Library, Level 2',
    time: '2026-07-08T09:15:00',
    distinctiveDetails: 'Cracked back panel, no case.',
    photo: foundPhonePhoto,
    scriptedAttributes: { itemType: 'Phone', colour: 'Black', brand: 'Apple' },
    status: 'searching',
    createdAt: '2026-07-08T09:20:00',
  },
  {
    id: 'found-2',
    staffId: 'user-staff-1',
    itemType: 'Backpack',
    colour: 'Black',
    brand: 'Adidas',
    location: 'FCI Cafeteria',
    time: '2026-07-06T13:00:00',
    distinctiveDetails: 'Spider-Man sticker on the front pocket.',
    photo: foundBackpackPhoto,
    scriptedAttributes: { itemType: 'Backpack', colour: 'Black', brand: 'Adidas' },
    status: 'matched',
    createdAt: '2026-07-06T13:10:00',
  },
  {
    id: 'found-3',
    staffId: 'user-staff-1',
    itemType: 'Watch',
    colour: 'Silver',
    brand: 'Casio',
    location: 'Sports Complex',
    time: '2026-07-02T17:45:00',
    distinctiveDetails: 'Digital display, silver metal strap.',
    photo: foundWatchPhoto,
    scriptedAttributes: { itemType: 'Watch', colour: 'Silver', brand: 'Casio' },
    status: 'resolved',
    createdAt: '2026-07-02T18:00:00',
  },
];

export const seedLostReports: LostItemReport[] = [
  {
    id: 'lost-1',
    claimantId: currentClaimantId,
    itemType: 'Phone',
    colour: 'Black',
    brand: 'Apple',
    location: 'MMU Library, Level 2',
    time: '2026-07-08T09:00:00',
    distinctiveDetails: 'Cracked on the back, no case.',
    status: 'searching',
    createdAt: '2026-07-08T10:00:00',
  },
  {
    id: 'lost-2',
    claimantId: currentClaimantId,
    itemType: 'Backpack',
    colour: 'Black',
    brand: 'Adidas',
    location: 'FCI Cafeteria',
    time: '2026-07-06T12:45:00',
    distinctiveDetails: 'Has a Spider-Man sticker on the front pocket.',
    // Verification already passed (verify-1) and a recovery case exists
    // awaiting staff review — claimant-facing status is 'verified', one
    // stage past plain 'matched'.
    status: 'verified',
    createdAt: '2026-07-06T13:30:00',
  },
  {
    id: 'lost-3',
    claimantId: 'user-claimant-3',
    itemType: 'Watch',
    colour: 'Silver',
    brand: 'Casio',
    location: 'Sports Complex',
    time: '2026-07-02T17:30:00',
    distinctiveDetails: 'Digital display, silver metal strap.',
    status: 'resolved',
    createdAt: '2026-07-02T18:15:00',
  },
];

export const seedRankedMatches: RankedMatch[] = [
  // Confirmed pairing driving the handover queue below.
  { id: 'match-1', foundItemId: 'found-2', lostReportId: 'lost-2', matchConfidence: 87 },
  // Low-confidence candidate: nothing obvious yet, list just "stays available" (spec-staff.md).
  { id: 'match-2', foundItemId: 'found-1', lostReportId: 'lost-1', matchConfidence: 42 },
  // Already resolved pairing, kept for record history.
  { id: 'match-3', foundItemId: 'found-3', lostReportId: 'lost-3', matchConfidence: 95 },
];

export const seedVerificationSessions: VerificationSession[] = [
  {
    id: 'verify-1',
    foundItemId: 'found-2',
    lostReportId: 'lost-2',
    // Only disclosure-hidden fields (keychain/distinctive mark, colour, brand) —
    // never itemType/location, which are visible to the claimant pre-verification.
    questions: [
      {
        prompt: 'What sticker is on the backpack?',
        expectedAnswer: 'spider-man sticker',
        options: ['Spider-Man sticker', 'Marvel logo patch', 'Anime character pin', 'No sticker'],
      },
      {
        prompt: 'What colour is the backpack?',
        expectedAnswer: 'black',
        options: ['Black', 'Grey', 'Navy', 'Olive'],
      },
      {
        prompt: 'What brand is the backpack?',
        expectedAnswer: 'adidas',
        options: ['Adidas', 'Herschel', 'Nike', 'Jansport'],
      },
    ],
    answers: ['spider-man sticker', 'black', 'adidas'],
    outcome: 'pass',
    closed: false,
  },
];

export const seedRecoveryCases: RecoveryCase[] = [
  {
    id: 'case-1',
    origin: 'claimant-verified',
    lostReportId: 'lost-2',
    foundItemId: 'found-2',
    verificationSessionId: 'verify-1',
    state: 'awaiting-decision',
    createdAt: '2026-07-09T11:00:00',
  },
  {
    id: 'case-2',
    origin: 'direct-release',
    lostReportId: 'lost-3',
    foundItemId: 'found-3',
    state: 'resolved',
    createdAt: '2026-07-03T09:00:00',
  },
];

export const seedNotifications: AppNotification[] = [
  {
    id: 'notif-1',
    userId: currentClaimantId,
    kind: 'match-found',
    message: 'A probable match was found for your Backpack report.',
    read: false,
    createdAt: '2026-07-09T10:00:00',
  },
  {
    id: 'notif-2',
    userId: 'user-staff-1',
    kind: 'awaiting-review',
    message: 'A verification session was completed and awaits your review.',
    read: false,
    createdAt: '2026-07-09T11:00:00',
  },
];
