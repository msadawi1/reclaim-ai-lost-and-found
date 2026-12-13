import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Icons } from '@/components/icon';
import { IconButton } from '@/components/icon-button';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type HomeHeaderProps = {
  unreadCount: number;
  onInbox: () => void;
  onProfile: () => void;
};

/** Logo on the left; inbox then profile on the right. */
export function HomeHeader({ unreadCount, onInbox, onProfile }: HomeHeaderProps) {
  const theme = useTheme();

  return (
    <View style={styles.row}>
      {/* TODO(brand): placeholder mark until the real Reclaim logo exists. */}
      <View style={styles.brand} accessible accessibilityRole="header" accessibilityLabel="Reclaim">
        <View style={[styles.mark, { backgroundColor: theme.accent }]}>
          <AppText variant="headline" style={styles.markLetter}>
            R
          </AppText>
        </View>
        <AppText variant="title" style={styles.wordmark}>
          Reclaim
        </AppText>
      </View>
      <View style={styles.actions}>
        <IconButton icon={Icons.inbox} accessibilityLabel="Inbox" badgeCount={unreadCount} onPress={onInbox} />
        <IconButton icon={Icons.profile} accessibilityLabel="Profile" onPress={onProfile} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  mark: { width: 34, height: 34, borderRadius: Radius.small, alignItems: 'center', justifyContent: 'center' },
  markLetter: { color: '#FFFFFF', fontWeight: '800' },
  wordmark: { fontWeight: '700' },
  actions: { flexDirection: 'row', gap: Spacing.three },
});
