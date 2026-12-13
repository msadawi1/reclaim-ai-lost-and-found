import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { FoundItemsSection } from '@/components/home/found-items-section';
import { HomeHeader } from '@/components/home/home-header';
import { HomeSkeleton } from '@/components/home/home-skeleton';
import { LoadError } from '@/components/home/load-error';
import { FirstReportHero } from '@/components/home/report-action';
import { ReportCard } from '@/components/home/report-card';
import { SearchField } from '@/components/home/search-field';
import { SectionHeader } from '@/components/home/section-header';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import type { HomeData } from '@/data/types';
import { useHomeData } from '@/data/use-home-data';
import { useTheme } from '@/hooks/use-theme';
import { unreadReportIds } from '@/lib/report-progress';
import { searchFoundItems } from '@/lib/search-found-items';

const RECENTLY_FOUND_LIMIT = 4;
const MOTION = { duration: 260, easing: Easing.out(Easing.cubic) };
const enter = FadeIn.duration(220);

function greetingFor(hour: number) {
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function HomeScreen() {
  const theme = useTheme();
  const router = useRouter();
  const home = useHomeData();
  const reduceMotion = useReducedMotion();
  const [query, setQuery] = useState('');
  const [searchActive, setSearchActive] = useState(false);
  const isRefreshing = home.isRefetching && !home.isPending;
  const unreadCount = home.data?.events.filter((e) => !e.read).length ?? 0;

  // Greeting collapses smoothly (height + opacity) when search takes over.
  const [greetingHeight, setGreetingHeight] = useState(0);
  const collapse = useSharedValue(0);
  useEffect(() => {
    collapse.value = withTiming(searchActive ? 1 : 0, reduceMotion ? { duration: 0 } : MOTION);
  }, [searchActive, collapse, reduceMotion]);
  const greetingStyle = useAnimatedStyle(() => ({
    height: greetingHeight ? greetingHeight * (1 - collapse.value) : undefined,
    opacity: 1 - collapse.value,
    marginBottom: -Spacing.five * collapse.value,
  }));

  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void home.refetch()}
            tintColor={theme.accent}
            colors={[theme.accent]}
          />
        }>
        <View style={styles.column}>
          <HomeHeader
            unreadCount={unreadCount}
            onInbox={() => router.navigate('/inbox')}
            onProfile={() => router.navigate('/profile')}
          />

          <Animated.View style={[styles.greetingClip, greetingStyle]} pointerEvents={searchActive ? 'none' : 'auto'}>
            <View
              style={styles.greeting}
              onLayout={(e) => greetingHeight === 0 && setGreetingHeight(e.nativeEvent.layout.height)}>
              <AppText variant="largeTitle" accessibilityRole="header">
                {greetingFor(new Date().getHours())}
                {home.data ? `, ${home.data.claimantFirstName}` : ''}
              </AppText>
              <AppText variant="subhead" color="textSecondary">
                {unreadCount > 0 ? 'You have updates on your reports.' : 'Here is where things stand.'}
              </AppText>
            </View>
          </Animated.View>

          <SearchField
            value={query}
            active={searchActive}
            onChangeText={setQuery}
            onFocus={() => setSearchActive(true)}
            onCancel={() => {
              setQuery('');
              setSearchActive(false);
            }}
          />

          {home.isPending && <HomeSkeleton />}
          {home.isError && <LoadError onRetry={() => void home.refetch()} />}
          {home.data && <HomeContent data={home.data} query={query} searchActive={searchActive} />}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

type HomeContentProps = { data: HomeData; query: string; searchActive: boolean };

function HomeContent({ data, query, searchActive }: HomeContentProps) {
  const router = useRouter();
  const openReport = (id: string) => router.push({ pathname: '/reports/[id]', params: { id } });
  const startReport = () => router.navigate('/report');

  // Search mode: focusing the search bar means the claimant wants to browse found items.
  if (searchActive) {
    const results = searchFoundItems(data.recentlyFound, query);
    return (
      <Animated.View key="search" entering={enter}>
        <FoundItemsSection
          title={query.trim() ? `${results.length} found ${results.length === 1 ? 'item' : 'items'}` : 'All found items'}
          items={results}
          emptyMessage={`No found items match “${query.trim()}” yet. Report it and we will email you when a similar item is logged.`}
          onReport={startReport}
        />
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
          {data.reports.map((report) => (
            <ReportCard
              key={report.id}
              report={report}
              collectionPoint={data.collectionPoint}
              isNew={unread.has(report.id)}
              onOpen={() => openReport(report.id)}
            />
          ))}
        </View>
      )}

      <FoundItemsSection
        title="Recently found"
        items={data.recentlyFound.slice(0, RECENTLY_FOUND_LIMIT)}
        emptyMessage="No found items have been logged yet."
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
    paddingTop: Spacing.three,
    gap: Spacing.five,
  },
  greetingClip: { overflow: 'hidden' },
  greeting: { gap: Spacing.one },
  content: { gap: Spacing.five },
  section: { gap: Spacing.four },
});
