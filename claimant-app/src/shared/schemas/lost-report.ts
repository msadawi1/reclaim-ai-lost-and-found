import type { ItemType } from '@/shared/schemas/item-type';

/**
 * Domain types for the claimant app. Status literals follow the FYP1 report's
 * class model (Table: enumerations used in the class diagram).
 */

export type RecordStatus = 'searching' | 'matched' | 'resolved';

export type CaseStatus =
  | 'verificationPending'
  | 'verificationFailed'
  | 'detailsReleased'
  | 'claimantDeclined'
  | 'awaitingStaffReview'
  | 'approved'
  | 'rejected'
  | 'closed';

export type RecoveryCaseSummary = {
  id: string;
  status: CaseStatus;
};

/** The claimant's own report: they described it, so its details are theirs to see. */
export type LostItemReportSummary = {
  id: string;
  itemType: ItemType;
  title: string;
  lostLocation: string;
  lostOn: string;
  status: RecordStatus;
  matchCount: number;
  activeCase?: RecoveryCaseSummary;
};

export type ClaimantEventKind = 'matchFound' | 'detailsReleased' | 'readyToCollect' | 'handoverRejected';

export type ClaimantEvent = {
  id: string;
  kind: ClaimantEventKind;
  reportId: string;
  read: boolean;
};

export type CollectionPoint = {
  name: string;
  hours: string;
  mapsQuery: string;
};
