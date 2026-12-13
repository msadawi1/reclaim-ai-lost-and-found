// Per-item-type presentation metadata shared across claimant screens:
// an emoji thumbnail (used when no photo is available/disclosed) and
// templated distinctive-mark suggestions for the manual report flow
// (spec-claimant.md — "smart suggestions... templated per item type").

const EMOJI_BY_TYPE: Record<string, string> = {
  phone: '📱',
  laptop: '💻',
  backpack: '🎒',
  'water bottle': '🚰',
  keys: '🔑',
  headphones: '🎧',
  wallet: '👛',
  'id card': '🪪',
  watch: '⌚',
};

const DEFAULT_EMOJI = '📦';

export function emojiForItemType(itemType: string): string {
  return EMOJI_BY_TYPE[itemType.trim().toLowerCase()] ?? DEFAULT_EMOJI;
}

const SUGGESTIONS_BY_TYPE: Record<string, string[]> = {
  phone: ['What is the phone’s background image?', 'Any case, sticker, or crack?', 'Is the screen cracked anywhere?'],
  laptop: ['Any stickers on the lid?', 'What is the desktop wallpaper?', 'Any scratches or dents?'],
  backpack: ['Any keychains or pins attached?', 'What’s usually kept in the front pocket?', 'Any patches or name tags?'],
  'water bottle': ['Any stickers or dents?', 'Are initials or a name marked on it?', 'Does it have a straw lid or a screw cap?'],
  keys: ['What keychain or fob is attached?', 'How many keys are on the ring?'],
  headphones: ['Wired or wireless?', 'Any visible scuffs or stickers?'],
  wallet: ['What cards or photos are inside?', 'Any visible wear or stitching damage?'],
  'id card': ['What name and student ID are printed on it?'],
  watch: ['Digital or analogue face?', 'Any scratches on the strap or glass?'],
};

const DEFAULT_SUGGESTIONS = ['Any stickers, scratches, or marks?', 'Anything unique that would identify it as yours?'];

/** Templated smart-suggestion prompts for the given item type (spec-claimant.md). */
export function suggestionsForItemType(itemType: string): string[] {
  return SUGGESTIONS_BY_TYPE[itemType.trim().toLowerCase()] ?? DEFAULT_SUGGESTIONS;
}

export const ITEM_TYPES = ['Phone', 'Laptop', 'Backpack', 'Water Bottle', 'Keys', 'Headphones', 'Wallet', 'ID Card', 'Watch'];

// Faked vision-extraction result (spec-general.md §6): any uploaded photo —
// claimant or staff — pre-fills this same canned template; every field stays
// editable. Shared so both report flows fake the "AI" identically.
export const SCRIPTED_PHOTO_EXTRACTION = {
  itemType: 'Phone',
  colour: 'Black',
  brand: 'Apple',
  distinctiveDetails: 'Small scratch near the top edge.',
};

// Known campus locations, shared by claimant reporting and staff registration.
export const LOCATIONS = ['MMU Library, Level 2', 'FCI Cafeteria', 'Sports Complex', 'Main Hall', 'Science Building'];

// Colour choices for the staff registration form's dropdown.
export const COLOURS = ['Black', 'White', 'Grey', 'Blue', 'Red', 'Green', 'Silver', 'Space Gray'];
