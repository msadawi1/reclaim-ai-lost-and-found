import { StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { Radius } from '@/constants/theme';
import type { ItemType } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';

// TODO(open decision): align with the final item_type list from the attribute schema.
const ITEM_TYPE_ICONS: Record<ItemType, IconName> = {
  backpack: { ios: 'backpack', android: 'backpack' },
  'water bottle': { ios: 'waterbottle', android: 'water_bottle' },
  umbrella: { ios: 'umbrella', android: 'umbrella' },
  keys: { ios: 'key', android: 'key' },
  earphones: { ios: 'headphones', android: 'headphones' },
  laptop: { ios: 'laptopcomputer', android: 'laptop' },
  phone: { ios: 'iphone', android: 'smartphone' },
  'ID card': { ios: 'person.text.rectangle', android: 'id_card' },
  wallet: { ios: 'wallet.bifold', android: 'wallet' },
  glasses: { ios: 'eyeglasses', android: 'eyeglasses' },
  book: { ios: 'book.closed', android: 'menu_book' },
  other: { ios: 'shippingbox', android: 'inventory_2' },
};

/** Category icon used in place of a photo, which stays hidden before verification. */
export function ItemTypeIcon({ type, size = 44 }: { type: ItemType; size?: number }) {
  const theme = useTheme();
  return (
    <View
      style={[styles.tile, { width: size, height: size, backgroundColor: theme.accentSoft }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      <Icon name={ITEM_TYPE_ICONS[type]} size={size * 0.5} color={theme.accentText} />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { borderRadius: Radius.small, alignItems: 'center', justifyContent: 'center' },
});
