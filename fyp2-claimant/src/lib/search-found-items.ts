import type { FoundItemListing } from '@/data/types';

/**
 * Disclosure-safe search (FR-4): matches item type and found location only.
 * Colour, brand and distinctive features are never searchable, because a hit
 * on them would reveal a hidden attribute to the claimant.
 */
export function searchFoundItems(items: FoundItemListing[], query: string): FoundItemListing[] {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return items;

  return items.filter((item) => {
    const searchable = `${item.itemType} ${item.foundLocation}`.toLowerCase();
    return terms.every((term) => searchable.includes(term));
  });
}
