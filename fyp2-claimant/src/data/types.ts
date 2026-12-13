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

export const ITEM_TYPES = [
  'backpack',
  'water bottle',
  'umbrella',
  'keys',
  'earphones',
  'laptop',
  'phone',
  'ID card',
  'wallet',
  'glasses',
  'book',
  'other',
] as const;

export type ItemType = (typeof ITEM_TYPES)[number];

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
 * Deliberately has no colour, brand, description or distinctive features,
 * so those fields cannot reach a claimant screen by accident. The photo is
 * an open decision (see `photo`).
 */
export type FoundItemListing = {
  id: string;
  itemType: ItemType;
  foundLocation: string;
  /**
   * ISO date the item was logged.
   * TODO(open decision): FR-4 says only item type and found location are exposed;
   * confirm a found date is acceptable, or update the requirement, before release.
   */
  foundAt: string;
  /**
   * Photo shown blurred before verification: a remote URL from the API, or a bundled asset in sample data.
   * TODO(open decision): conflicts with FR-4 and the disclosure rule. A blur done on the device still sends
   * the full photo to the phone, and even a strong blur reveals colour, which is a hidden proof field.
   * Before release, update the requirement or serve a server-side blurred copy only.
   */
  photo: string | number;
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

export interface FoundItemsRepository {
  /** Every found item a claimant may browse, newest first, disclosure-safe. */
  listFoundItems(): Promise<FoundItemListing[]>;
}
