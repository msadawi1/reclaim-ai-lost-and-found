import type { FoundItemListing } from '@/shared/schemas/found-item';
import { ITEM_TYPES, type ItemType } from '@/shared/schemas/item-type';

export type FoundItemFilters = {
  itemType: ItemType | null;
  location: string | null;
};

export const NO_FILTERS: FoundItemFilters = { itemType: null, location: null };

export function filterFoundItems(items: FoundItemListing[], filters: FoundItemFilters) {
  return items.filter(
    (item) =>
      (!filters.itemType || item.itemType === filters.itemType) &&
      (!filters.location || item.foundLocation === filters.location),
  );
}

/** Only offer categories and places that have at least one found item. */
export function filterOptions(items: FoundItemListing[]) {
  return {
    itemTypes: ITEM_TYPES.filter((type) => items.some((item) => item.itemType === type)),
    locations: [...new Set(items.map((item) => item.foundLocation))].sort(),
  };
}
