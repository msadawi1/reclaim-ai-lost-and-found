import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { FoundItemCard } from '@/components/home/found-item-card';
import { Spacing } from '@/constants/theme';
import type { FoundItemListing } from '@/data/types';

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
