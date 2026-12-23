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
