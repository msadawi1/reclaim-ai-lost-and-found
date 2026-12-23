import type { ItemType } from '@/shared/schemas/item-type';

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
