/** DEV TOOL: floating entry to Live settings. Renders nothing outside dev builds. */
import { useRouter } from 'expo-router';
import { Platform, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, Icons } from '@/shared/components/icon';
import { useTheme } from '@/shared/hooks/use-theme';
import { Spacing } from '@/shared/theme/theme';

// The native tab bar floats over content, so clear its height plus the safe-area inset.
const TAB_BAR_HEIGHT = Platform.select({ ios: 72, android: 80, default: 88 });

export function ThemeLabButton() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const theme = useTheme();
  if (!__DEV__) return null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Open live settings"
      onPress={() => router.push('/live-settings')}
      style={[
        styles.button,
        { backgroundColor: theme.accent, bottom: insets.bottom + TAB_BAR_HEIGHT + Spacing.three },
      ]}>
      <Icon name={Icons.palette} size={22} color={theme.onAccent} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    right: Spacing.five,
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 12px rgba(0,0,0,0.25)',
  },
});
