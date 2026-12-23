import { StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/components/app-text';
import { Card } from '@/shared/components/card';
import type { FoundItemListing } from '@/shared/schemas/found-item';
import { Spacing } from '@/shared/theme/theme';

import { FoundItemCard } from './found-item-card';

type FoundItemListProps = {
  items: FoundItemListing[];
  emptyMessage: string;
  onSelectItem: (item: FoundItemListing) => void;
};

/** Found items as separate cards. */
export function FoundItemList({ items, emptyMessage, onSelectItem }: FoundItemListProps) {
  if (items.length === 0) {
    return (
      <Card>
        <AppText variant="subhead" color="textSecondary">
          {emptyMessage}
        </AppText>
      </Card>
    );
  }
  return (
    <View style={styles.list}>
      {items.map((item) => (
        <FoundItemCard key={item.id} item={item} onPress={() => onSelectItem(item)} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: Spacing.three },
});
