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

export type ItemType =
  | 'backpack'
  | 'water bottle'
  | 'umbrella'
  | 'keys'
  | 'earphones'
  | 'laptop'
  | 'phone'
  | 'ID card'
  | 'wallet'
  | 'glasses'
  | 'book'
  | 'other';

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

/**
 * A found item as a claimant may see it before verification (FR-4).
 * Deliberately has no photo, colour, brand, description or distinctive
 * features, so those fields cannot reach a claimant screen by accident.
 */
export type FoundItemListing = {
  id: string;
  itemType: ItemType;
  foundLocation: string;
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

export type HomeData = {
  claimantFirstName: string;
  reports: LostItemReportSummary[];
  pastReportCount: number;
  events: ClaimantEvent[];
  recentlyFound: FoundItemListing[];
  collectionPoint: CollectionPoint;
};

export interface HomeRepository {
  getHome(): Promise<HomeData>;
}
