import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/components/app-text';
import { Icon, type IconName } from '@/shared/components/icon';
import { useTheme } from '@/shared/hooks/use-theme';
import { Radius, Spacing } from '@/shared/theme/theme';

type PrimaryButtonProps = {
  label: string;
  onPress: () => void;
  icon?: IconName;
  /** filled: the main action. tonal: secondary. outlined: quiet, for actions inside a tinted box. */
  variant?: 'filled' | 'tonal' | 'outlined';
};

export function PrimaryButton({ label, onPress, icon, variant = 'filled' }: PrimaryButtonProps) {
  const theme = useTheme();
  const filled = variant === 'filled';
  const outlined = variant === 'outlined';
  const background = filled ? theme.accent : outlined ? theme.surface : theme.accentSoft;
  const foreground = filled ? theme.onAccent : theme.accentText;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      android_ripple={{ color: theme.shadow }}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: background, opacity: pressed ? 0.85 : 1 },
        outlined && { borderWidth: 1, borderColor: theme.border },
      ]}>
      <View style={styles.content}>
        {icon && <Icon name={icon} size={18} color={foreground} weight="semibold" />}
        <AppText variant="headline" style={[{ color: foreground }, outlined && styles.quietLabel]}>
          {label}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 50,
    borderRadius: Radius.medium,
    justifyContent: 'center',
    paddingHorizontal: Spacing.five,
    overflow: 'hidden',
  },
  quietLabel: { fontWeight: '500' },
  content: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.two },
});
