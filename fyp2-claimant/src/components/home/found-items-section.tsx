import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { FoundItemRow } from '@/components/home/found-item-row';
import { SectionHeader } from '@/components/home/section-header';
import { PrimaryButton } from '@/components/primary-button';
import { Spacing } from '@/constants/theme';
import type { FoundItemListing } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';

const DISCLOSURE_NOTE = 'Verify it’s yours to unlock photos and details.';

type FoundItemsSectionProps = {
  title: string;
  items: FoundItemListing[];
  emptyMessage: string;
  onSeeAll?: () => void;
  onReport?: () => void;
};

export function FoundItemsSection({ title, items, emptyMessage, onSeeAll, onReport }: FoundItemsSectionProps) {
  const theme = useTheme();

  return (
    <View style={styles.section}>
      <SectionHeader
        title={title}
        subtitle={DISCLOSURE_NOTE}
        actionLabel={onSeeAll && 'See all'}
        onAction={onSeeAll}
      />
      <Card style={styles.card}>
        {items.length === 0 ? (
          <View style={styles.empty}>
            <AppText variant="subhead" color="textSecondary">
              {emptyMessage}
            </AppText>
            {onReport && <PrimaryButton label="Report a lost item" variant="tonal" onPress={onReport} />}
          </View>
        ) : (
          items.map((item, index) => (
            <View
              key={item.id}
              style={index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.border }}>
              <FoundItemRow item={item} />
            </View>
          ))
        )}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: Spacing.three },
  card: { paddingVertical: Spacing.two },
  empty: { gap: Spacing.three, paddingVertical: Spacing.three },
});
