import { useRouter } from 'expo-router';

import type { FoundItemListing } from '@/shared/schemas/found-item';

/**
 * A found item can't be claimed directly (FR-4): the claimant reports it as lost,
 * prefilled with the item's type and place, and matching does the rest.
 */
export function useReportFoundItem() {
  const router = useRouter();
  return (item: FoundItemListing) =>
    router.navigate({ pathname: '/report', params: { itemType: item.itemType, location: item.foundLocation } });
}
