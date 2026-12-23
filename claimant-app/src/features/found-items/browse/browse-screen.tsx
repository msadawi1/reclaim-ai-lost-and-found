import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/shared/components/app-text';
import { Card } from '@/shared/components/card';
import { LoadError } from '@/shared/components/load-error';
import { PrimaryButton } from '@/shared/components/primary-button';
import { useTheme } from '@/shared/hooks/use-theme';
import { capitalise } from '@/shared/lib/text';
import type { FoundItemListing } from '@/shared/schemas/found-item';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/shared/theme/theme';

import { FilterChips } from './components/filter-chips';
import { FoundItemList } from './components/found-item-list';
import { useFoundItems } from './hooks/use-found-items';
import { useReportFoundItem } from './hooks/use-report-found-item';
import { filterFoundItems, filterOptions, type FoundItemFilters, NO_FILTERS } from './utils/filter-found-items';

const BROWSE_HINT = 'Think one is yours? Tap it to report it, and we will match and verify it with you.';

export function BrowseScreen() {
  const theme = useTheme();
  const foundItems = useFoundItems();

  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.scroll}>
        <View style={styles.column}>
          <View style={styles.heading}>
            <AppText variant="largeTitle" accessibilityRole="header">
              Browse
            </AppText>
            <AppText variant="subhead" color="textSecondary">
              {BROWSE_HINT}
            </AppText>
          </View>
          {foundItems.isPending && (
            <View style={styles.status} accessibilityRole="progressbar" accessibilityLabel="Loading found items">
              <ActivityIndicator color={theme.accentText} />
            </View>
          )}
          {foundItems.isError && (
            <LoadError
              title="Could not load found items"
              message="Check your connection and try again."
              onRetry={() => void foundItems.refetch()}
            />
          )}
          {foundItems.data && <FilteredFoundItems items={foundItems.data} />}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function FilteredFoundItems({ items }: { items: FoundItemListing[] }) {
  const reportFoundItem = useReportFoundItem();
  const [filters, setFilters] = useState<FoundItemFilters>(NO_FILTERS);
  const options = filterOptions(items);
  const results = filterFoundItems(items, filters);
  const filtered = filters.itemType !== null || filters.location !== null;

  return (
    <View style={styles.content}>
      <View style={styles.filters}>
        <FilterChips
          label="Category"
          options={options.itemTypes.map((type) => ({ label: capitalise(type), value: type }))}
          selected={filters.itemType}
          onSelect={(itemType) => setFilters((f) => ({ ...f, itemType }))}
        />
        <FilterChips
          label="Location"
          options={options.locations.map((location) => ({ label: location, value: location }))}
          selected={filters.location}
          onSelect={(location) => setFilters((f) => ({ ...f, location }))}
        />
      </View>

      <AppText variant="footnote" color="textSecondary" accessibilityLiveRegion="polite">
        {results.length} found {results.length === 1 ? 'item' : 'items'}
      </AppText>

      {filtered && results.length === 0 ? (
        <Card style={styles.noMatch}>
          <AppText variant="subhead" color="textSecondary">
            No found items match these filters.
          </AppText>
          <PrimaryButton label="Clear filters" variant="tonal" onPress={() => setFilters(NO_FILTERS)} />
        </Card>
      ) : (
        <FoundItemList
          items={results}
          emptyMessage="No found items have been logged yet."
          onSelectItem={reportFoundItem}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { paddingBottom: BottomTabInset + Spacing.six },
  column: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.five,
    paddingTop: Spacing.three,
    gap: Spacing.five,
  },
  heading: { gap: Spacing.two },
  content: { gap: Spacing.four },
  filters: { gap: Spacing.four },
  status: { alignItems: 'center', paddingVertical: Spacing.six },
  noMatch: { gap: Spacing.three },
});
