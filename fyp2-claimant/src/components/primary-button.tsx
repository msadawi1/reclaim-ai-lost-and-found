import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Icon, type IconName } from '@/components/icon';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type PrimaryButtonProps = {
  label: string;
  onPress: () => void;
  icon?: IconName;
  variant?: 'filled' | 'tonal';
};

export function PrimaryButton({ label, onPress, icon, variant = 'filled' }: PrimaryButtonProps) {
  const theme = useTheme();
  const filled = variant === 'filled';
  const background = filled ? theme.accent : theme.accentSoft;
  const foreground = filled ? theme.onAccent : theme.accentText;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      android_ripple={{ color: theme.shadow }}
      style={({ pressed }) => [styles.button, { backgroundColor: background, opacity: pressed ? 0.85 : 1 }]}>
      <View style={styles.content}>
        {icon && <Icon name={icon} size={18} color={foreground} weight="semibold" />}
        <AppText variant="headline" style={{ color: foreground }}>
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
  content: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.two },
});
