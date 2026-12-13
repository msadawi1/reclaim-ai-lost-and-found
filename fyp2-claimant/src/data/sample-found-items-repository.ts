import type { FoundItemListing, FoundItemsRepository, ItemType } from '@/data/types';

/**
 * SAMPLE DATA ONLY. Stands in for the FastAPI backend until it exists.
 * Newest first; the home feed shows the first few, search covers all of them.
 */
const HOUR_MS = 60 * 60 * 1000;

/** Sample dates stay relative to now so the preview always looks current. */
function daysAgo(days: number) {
  return new Date(Date.now() - (days * 24 + 3) * HOUR_MS).toISOString();
}

/** Sample photos (see assets/found-items/CREDITS.md). */
const PHOTOS = {
  umbrella: require('../../assets/found-items/umbrella.jpg'),
  earphones: require('../../assets/found-items/earphones.jpg'),
  'ID card': require('../../assets/found-items/id-card.jpg'),
  keys: require('../../assets/found-items/keys.jpg'),
  laptop: require('../../assets/found-items/laptop.jpg'),
  wallet: require('../../assets/found-items/wallet.jpg'),
  backpack: require('../../assets/found-items/backpack.jpg'),
  glasses: require('../../assets/found-items/glasses.jpg'),
  phone: require('../../assets/found-items/phone.jpg'),
  book: require('../../assets/found-items/book.jpg'),
  'water bottle': require('../../assets/found-items/water-bottle.jpg'),
} satisfies Partial<Record<ItemType, number>>;

export const SAMPLE_FOUND_ITEMS: FoundItemListing[] = [
  { id: 'F-512', itemType: 'umbrella', foundLocation: 'Library, Level 1', foundAt: daysAgo(0) , photo: PHOTOS['umbrella'] },
  { id: 'F-511', itemType: 'earphones', foundLocation: 'Lecture hall block', foundAt: daysAgo(1) , photo: PHOTOS['earphones'] },
  { id: 'F-509', itemType: 'ID card', foundLocation: 'Student centre', foundAt: daysAgo(1) , photo: PHOTOS['ID card'] },
  { id: 'F-508', itemType: 'keys', foundLocation: 'FCI building', foundAt: daysAgo(2) , photo: PHOTOS['keys'] },
  { id: 'F-506', itemType: 'laptop', foundLocation: 'Library, Level 2', foundAt: daysAgo(3) , photo: PHOTOS['laptop'] },
  { id: 'F-503', itemType: 'wallet', foundLocation: 'Main cafeteria', foundAt: daysAgo(4) , photo: PHOTOS['wallet'] },
  { id: 'F-498', itemType: 'backpack', foundLocation: 'FOM building', foundAt: daysAgo(6) , photo: PHOTOS['backpack'] },
  { id: 'F-495', itemType: 'glasses', foundLocation: 'Library, Level 3', foundAt: daysAgo(8) , photo: PHOTOS['glasses'] },
  { id: 'F-491', itemType: 'phone', foundLocation: 'Sports complex', foundAt: daysAgo(11) , photo: PHOTOS['phone'] },
  { id: 'F-487', itemType: 'book', foundLocation: 'Lecture hall block', foundAt: daysAgo(14) , photo: PHOTOS['book'] },
  { id: 'F-482', itemType: 'water bottle', foundLocation: 'Sports complex', foundAt: daysAgo(19) , photo: PHOTOS['water bottle'] },
  { id: 'F-476', itemType: 'umbrella', foundLocation: 'Main cafeteria', foundAt: daysAgo(26) , photo: PHOTOS['umbrella'] },
];

const SAMPLE_LATENCY_MS = 500;

export const sampleFoundItemsRepository: FoundItemsRepository = {
  async listFoundItems() {
    await new Promise((resolve) => setTimeout(resolve, SAMPLE_LATENCY_MS));
    return SAMPLE_FOUND_ITEMS;
  },
};
