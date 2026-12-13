import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Icon, Icons } from '@/components/icon';
import { ItemTypeIcon } from '@/components/item-type-icon';
import { Spacing } from '@/constants/theme';
import type { FoundItemListing } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';

function capitalise(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Pre-verification listing: item type and found location only (FR-4). */
export function FoundItemRow({ item }: { item: FoundItemListing }) {
  const theme = useTheme();
  const type = capitalise(item.itemType);

  return (
    <View accessible accessibilityLabel={`${type}, found at ${item.foundLocation}`} style={styles.row}>
      <ItemTypeIcon type={item.itemType} size={40} />
      <View style={styles.text}>
        <AppText variant="headline">{type}</AppText>
        <View style={styles.location}>
          <Icon name={Icons.location} size={13} color={theme.textSecondary} />
          <AppText variant="footnote" color="textSecondary" numberOfLines={1} style={styles.grow}>
            {item.foundLocation}
          </AppText>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.two,
  },
  text: { flex: 1, gap: Spacing.half },
  location: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one },
  grow: { flex: 1 },
});
