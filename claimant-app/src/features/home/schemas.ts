import type { FoundItemListing } from '@/shared/schemas/found-item';
import type { ClaimantEvent, CollectionPoint, LostItemReportSummary } from '@/shared/schemas/lost-report';

export type HomeData = {
  claimantFirstName: string;
  reports: LostItemReportSummary[];
  pastReportCount: number;
  events: ClaimantEvent[];
  recentlyFound: FoundItemListing[];
  collectionPoint: CollectionPoint;
};
