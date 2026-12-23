import { useEffect, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/shared/components/app-text';
import { Icon, Icons } from '@/shared/components/icon';
import { useTheme } from '@/shared/hooks/use-theme';
import { withAlpha } from '@/shared/lib/with-alpha';
import { BandControlAlpha, MaxContentWidth, Radius, Spacing } from '@/shared/theme/theme';

const INBOX_SIZE = 44;
const INBOX_SLOT = INBOX_SIZE + Spacing.three;
const MOTION = { duration: 240, easing: Easing.out(Easing.cubic) };

type HomeHeaderProps = {
  unreadCount: number;
  onInbox: () => void;
  /** While searching, the inbox steps aside so the search field gets the full row. */
  searching: boolean;
  /** Fills the row, i.e. the search field. */
  children: ReactNode;
  /** Shown under the search row; steps aside while searching. */
  actions?: ReactNode;
};

/** Full-width band at the top of Home: search and inbox on one row, quick actions below. */
export function HomeHeader({ unreadCount, onInbox, searching, children, actions }: HomeHeaderProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  // iOS scroll views already inset content below the status bar (contentInsetAdjustmentBehavior).
  const topInset = Platform.OS === 'ios' ? 0 : insets.top;
  const inboxLabel = unreadCount > 0 ? `Inbox, ${unreadCount} unread` : 'Inbox';

  const hidden = useSharedValue(searching ? 1 : 0);
  useEffect(() => {
    hidden.value = withTiming(searching ? 1 : 0, reduceMotion ? { duration: 0 } : MOTION);
  }, [searching, hidden, reduceMotion]);
  const inboxSlotStyle = useAnimatedStyle(() => ({
    width: (1 - hidden.value) * INBOX_SLOT,
    opacity: 1 - hidden.value,
  }));

  return (
    <View style={[styles.band, { backgroundColor: theme.band, paddingTop: topInset + Spacing.three }]}>
      {/* Fills the status bar area and iOS overscroll above the band, so no seam shows. */}
      <View style={[styles.overscroll, { backgroundColor: theme.band }]} />
      <View style={styles.inner}>
        <View style={styles.middle}>{children}</View>

        <Animated.View
          style={[styles.inboxSlot, inboxSlotStyle]}
          pointerEvents={searching ? 'none' : 'auto'}
          accessibilityElementsHidden={searching}
          importantForAccessibility={searching ? 'no-hide-descendants' : 'auto'}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={inboxLabel}
            onPress={onInbox}
            style={({ pressed }) => [
              styles.inbox,
              { backgroundColor: withAlpha(theme.onBand, BandControlAlpha), opacity: pressed ? 0.7 : 1 },
            ]}>
            <Icon name={Icons.bell} size={20} color={theme.onBand} />
            {unreadCount > 0 && (
              <View style={[styles.badge, { backgroundColor: theme.bandDanger, borderColor: theme.band }]}>
                <AppText variant="caption" style={[styles.badgeText, { color: theme.onBandDanger }]}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </AppText>
              </View>
            )}
          </Pressable>
        </Animated.View>
      </View>
      {actions && !searching && (
        <Animated.View
          entering={reduceMotion ? undefined : FadeIn.duration(MOTION.duration)}
          exiting={reduceMotion ? undefined : FadeOut.duration(MOTION.duration)}
          style={styles.actions}>
          {actions}
        </Animated.View>
      )}
    </View>
  );
}

const OVERSCROLL = 1000;

const styles = StyleSheet.create({
  band: { paddingBottom: Spacing.five },
  overscroll: { position: 'absolute', left: 0, right: 0, top: -OVERSCROLL, height: OVERSCROLL },
  inner: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.five,
  },
  middle: { flex: 1 },
  actions: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.five,
    paddingTop: Spacing.four,
  },
  inboxSlot: { alignItems: 'flex-end' },
  inbox: {
    width: INBOX_SIZE,
    height: INBOX_SIZE,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { fontSize: 11, lineHeight: 14, fontWeight: '700' },
});
