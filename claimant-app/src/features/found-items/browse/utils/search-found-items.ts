import type { FoundItemListing } from '@/shared/schemas/found-item';
import { ITEM_TYPES } from '@/shared/schemas/item-type';

export type FoundItemSearch = {
  results: FoundItemListing[];
  /** Words dropped because they are not an item type or a place, such as colours or brands. */
  ignoredTerms: string[];
};

/**
 * Disclosure-safe search (FR-4, FR-6): matches item type and found location only.
 * Colour, brand and distinctive features are never searchable, because a hit
 * on them would reveal a hidden attribute. Words that cannot match any type or
 * place are ignored rather than failing the whole query, so "black backpack"
 * still finds backpacks.
 */
export function searchFoundItems(items: FoundItemListing[], query: string): FoundItemSearch {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return { results: items, ignoredTerms: [] };

  const vocabulary = [...ITEM_TYPES, ...items.map((item) => item.foundLocation)].map((word) => word.toLowerCase());
  const isSearchable = (term: string) => vocabulary.some((word) => word.includes(term));

  const usable = terms.filter(isSearchable);
  const ignoredTerms = terms.filter((term) => !isSearchable(term));
  if (usable.length === 0) return { results: [], ignoredTerms };

  const results = items.filter((item) => {
    const searchable = `${item.itemType} ${item.foundLocation}`.toLowerCase();
    return usable.every((term) => searchable.includes(term));
  });
  return { results, ignoredTerms };
}
