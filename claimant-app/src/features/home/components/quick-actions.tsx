import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/components/app-text';
import { useTheme } from '@/shared/hooks/use-theme';
import { withAlpha } from '@/shared/lib/with-alpha';
import { BandControlAlpha, Radius, Spacing } from '@/shared/theme/theme';

type QuickActionsProps = {
  onLost: () => void;
  onFound: () => void;
};

/** The two ways into the system, on the home header band. */
export function QuickActions({ onLost, onFound }: QuickActionsProps) {
  return (
    <View style={styles.row}>
      <QuickAction label="I lost something" onPress={onLost} />
      <QuickAction label="I found something" onPress={onFound} />
    </View>
  );
}

function QuickAction({ label, onPress }: { label: string; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.action,
        { backgroundColor: withAlpha(theme.onBand, BandControlAlpha), opacity: pressed ? 0.7 : 1 },
      ]}>
      <AppText variant="subhead" numberOfLines={2} style={[styles.label, { color: theme.onBand }]}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: Spacing.three },
  action: {
    flex: 1,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.three,
    borderRadius: Radius.medium,
  },
  label: { fontWeight: '600', textAlign: 'center' },
});
