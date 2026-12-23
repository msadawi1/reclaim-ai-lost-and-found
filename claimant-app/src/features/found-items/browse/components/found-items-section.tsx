import { StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/components/app-text';
import { SectionHeader } from '@/shared/components/section-header';
import { useTheme } from '@/shared/hooks/use-theme';
import type { FoundItemListing } from '@/shared/schemas/found-item';
import { Radius, Spacing } from '@/shared/theme/theme';

import { FoundItemList } from './found-item-list';

const BROWSE_HINT = 'Think one is yours? Tap it to report it, and we will match and verify it with you.';

type FoundItemsSectionProps = {
  title: string;
  items: FoundItemListing[];
  emptyMessage: string;
  onSelectItem: (item: FoundItemListing) => void;
  /** Shown above the list, e.g. why some search words were ignored. */
  notice?: string;
  onSeeAll?: () => void;
};

export function FoundItemsSection({
  title,
  items,
  emptyMessage,
  onSelectItem,
  notice,
  onSeeAll,
}: FoundItemsSectionProps) {
  const theme = useTheme();

  return (
    <View style={styles.section}>
      <SectionHeader title={title} subtitle={BROWSE_HINT} actionLabel={onSeeAll && 'See all'} onAction={onSeeAll} />
      {notice && (
        <View style={[styles.notice, { backgroundColor: theme.surfaceMuted }]}>
          <AppText variant="footnote" color="textSecondary">
            {notice}
          </AppText>
        </View>
      )}
      <FoundItemList items={items} emptyMessage={emptyMessage} onSelectItem={onSelectItem} />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: Spacing.three },
  notice: { borderRadius: Radius.small, paddingHorizontal: Spacing.three, paddingVertical: Spacing.two },
});
