import { useFocusEffect, useRouter } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { BackHandler, Keyboard, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { FoundItemsSearch } from '@/components/home/found-items-search';
import { FoundItemsSection } from '@/components/home/found-items-section';
import { HomeHeader } from '@/components/home/home-header';
import { HomeSkeleton } from '@/components/home/home-skeleton';
import { QuickActions } from '@/components/home/quick-actions';
import { LoadError } from '@/components/home/load-error';
import { FirstReportHero } from '@/components/home/report-action';
import { ReportCard } from '@/components/home/report-card';
import { SearchField } from '@/components/home/search-field';
import { SectionHeader } from '@/components/home/section-header';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import type { HomeData } from '@/data/types';
import { useHomeData } from '@/data/use-home-data';
import { useReportFoundItem } from '@/hooks/use-report-found-item';
import { useTheme } from '@/hooks/use-theme';
import { sortByUrgency, unreadReportIds, type ReportSection } from '@/lib/report-progress';
import { ThemeLabButton } from '@/theme-lab/theme-lab-button';

const RECENTLY_FOUND_LIMIT = 4;
const enter = FadeIn.duration(220);

export default function HomeScreen() {
  const theme = useTheme();
  const router = useRouter();
  const home = useHomeData();
  const unreadCount = home.data?.events.filter((e) => !e.read).length ?? 0;

  // Light status bar over the header band while Home is on screen.
  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle('light');
      return () => setStatusBarStyle('auto');
    }, []),
  );
  const [query, setQuery] = useState('');
  const [searchActive, setSearchActive] = useState(false);
  const isRefreshing = home.isRefetching && !home.isPending;

  const cancelSearch = () => {
    Keyboard.dismiss();
    setQuery('');
    setSearchActive(false);
  };

  // Android back leaves search mode instead of exiting the app.
  useEffect(() => {
    if (!searchActive) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      cancelSearch();
      return true;
    });
    return () => subscription.remove();
  }, [searchActive]);

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void home.refetch()}
            tintColor={theme.onBand}
            colors={[theme.accentText]}
          />
        }>
        <HomeHeader
          unreadCount={unreadCount}
          searching={searchActive}
          onInbox={() => router.push('/inbox')}
          actions={
            <QuickActions onLost={() => router.navigate('/report')} onFound={() => router.push('/found-guide')} />
          }>
          <SearchField
            value={query}
            active={searchActive}
            onChangeText={setQuery}
            onFocus={() => setSearchActive(true)}
            onCancel={cancelSearch}
          />
        </HomeHeader>

        <View style={styles.column}>
          {home.isPending && <HomeSkeleton />}
          {home.isError && (
            <LoadError
              title="Could not load your reports"
              message="Check your connection and try again. Your reports are safe."
              onRetry={() => void home.refetch()}
            />
          )}
          {home.data && <HomeContent data={home.data} query={query} searchActive={searchActive} />}
        </View>
      </ScrollView>
      <ThemeLabButton />
    </View>
  );
}

type HomeContentProps = { data: HomeData; query: string; searchActive: boolean };

function HomeContent({ data, query, searchActive }: HomeContentProps) {
  const router = useRouter();
  const openReport = (id: string, section: ReportSection) =>
    router.push({ pathname: '/reports/[id]', params: { id, section } });
  const startReport = () => router.navigate('/report');
  const reportFoundItem = useReportFoundItem();

  // Search mode: focusing the search bar means the claimant wants to browse found items.
  if (searchActive) {
    return (
      <Animated.View key="search" entering={enter}>
        <FoundItemsSearch query={query} onSelectItem={reportFoundItem} onReport={startReport} />
      </Animated.View>
    );
  }

  const unread = unreadReportIds(data.events);

  return (
    <Animated.View key="home" entering={enter} style={styles.content}>
      {data.reports.length === 0 ? (
        <FirstReportHero onReport={startReport} />
      ) : (
        <View style={styles.section}>
          <SectionHeader
            title="Your reports"
            actionLabel={data.pastReportCount > 0 ? `Past reports (${data.pastReportCount})` : undefined}
            onAction={() => router.push('/reports')}
          />
          {sortByUrgency(data.reports).map((report) => (
            <ReportCard
              key={report.id}
              report={report}
              collectionPoint={data.collectionPoint}
              isNew={unread.has(report.id)}
              onOpen={(section) => openReport(report.id, section)}
            />
          ))}
        </View>
      )}

      <FoundItemsSection
        title="Recently found"
        items={data.recentlyFound.slice(0, RECENTLY_FOUND_LIMIT)}
        emptyMessage="No found items have been logged yet."
        onSelectItem={reportFoundItem}
        onSeeAll={() => router.navigate('/browse')}
      />
    </Animated.View>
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
    paddingTop: Spacing.two,
    gap: Spacing.five,
  },
  content: { gap: Spacing.five },
  section: { gap: Spacing.four },
});
