import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Icon, type IconName } from '@/components/icon';
import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type IconButtonProps = {
  icon: IconName;
  accessibilityLabel: string;
  onPress: () => void;
  badgeCount?: number;
};

/** 44pt circular header button with an optional unread badge. */
export function IconButton({ icon, accessibilityLabel, onPress, badgeCount = 0 }: IconButtonProps) {
  const theme = useTheme();
  const label = badgeCount > 0 ? `${accessibilityLabel}, ${badgeCount} unread` : accessibilityLabel;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: theme.surface, boxShadow: `0 1px 6px ${theme.shadow}`, opacity: pressed ? 0.75 : 1 },
      ]}>
      <Icon name={icon} size={20} color={theme.text} />
      {badgeCount > 0 && (
        <View style={[styles.badge, { backgroundColor: theme.danger, borderColor: theme.background }]}>
          <AppText variant="caption" style={styles.badgeText}>
            {badgeCount > 9 ? '9+' : badgeCount}
          </AppText>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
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
  badgeText: { color: '#FFFFFF', fontSize: 11, lineHeight: 14, fontWeight: '700' },
});
