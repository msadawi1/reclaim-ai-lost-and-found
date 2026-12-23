import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/components/app-text';
import { PrimaryButton } from '@/shared/components/primary-button';
import { useTheme } from '@/shared/hooks/use-theme';
import type { FoundItemListing } from '@/shared/schemas/found-item';
import { Spacing } from '@/shared/theme/theme';

import { useFoundItems } from '../hooks/use-found-items';
import { searchFoundItems } from '../utils/search-found-items';
import { EmptySearch } from './empty-search';
import { FoundItemsSection } from './found-items-section';

const SEARCH_TIP = 'Try the item type or the place, like “umbrella” or “library”.';

function ignoredNotice(terms: string[]) {
  const quoted = terms.map((term) => `“${term}”`).join(', ');
  const verb = terms.length === 1 ? 'isn’t' : 'aren’t';
  return `${quoted} ${verb} searchable. Colour, brand and other details stay hidden so only the owner can prove them.`;
}

type FoundItemsSearchProps = {
  query: string;
  onSelectItem: (item: FoundItemListing) => void;
  onReport: () => void;
};

/** Search mode: the full found-item list, filtered by type and place only. */
export function FoundItemsSearch({ query, onSelectItem, onReport }: FoundItemsSearchProps) {
  const theme = useTheme();
  const foundItems = useFoundItems();

  if (foundItems.isPending) {
    return (
      <View style={styles.status} accessibilityRole="progressbar" accessibilityLabel="Loading found items">
        <ActivityIndicator color={theme.accentText} />
      </View>
    );
  }

  if (foundItems.isError) {
    return (
      <View style={styles.status}>
        <AppText variant="subhead" color="textSecondary" style={styles.center}>
          Could not load found items. Check your connection and try again.
        </AppText>
        <PrimaryButton label="Try again" variant="tonal" onPress={() => void foundItems.refetch()} />
      </View>
    );
  }

  const trimmed = query.trim();
  const { results, ignoredTerms } = searchFoundItems(foundItems.data, trimmed);
  const ignored = ignoredTerms.length > 0 ? ignoredNotice(ignoredTerms) : undefined;

  if (trimmed && results.length === 0) {
    return <EmptySearch query={trimmed} tip={ignored ?? SEARCH_TIP} onReport={onReport} />;
  }

  return (
    <FoundItemsSection
      title={trimmed ? `${results.length} found ${results.length === 1 ? 'item' : 'items'}` : 'All found items'}
      items={results}
      notice={ignored}
      emptyMessage="No found items have been logged yet."
      onSelectItem={onSelectItem}
    />
  );
}

const styles = StyleSheet.create({
  status: { alignItems: 'center', gap: Spacing.three, paddingVertical: Spacing.six },
  center: { textAlign: 'center' },
});
