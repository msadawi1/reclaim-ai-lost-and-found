import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/components/app-text';
import { Spacing } from '@/shared/theme/theme';

type SectionHeaderProps = {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function SectionHeader({ title, subtitle, actionLabel, onAction }: SectionHeaderProps) {
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <AppText variant="title" accessibilityRole="header">
          {title}
        </AppText>
        {actionLabel && onAction && (
          <Pressable accessibilityRole="link" hitSlop={12} onPress={onAction}>
            <AppText variant="subhead" color="accentText" style={styles.action}>
              {actionLabel}
            </AppText>
          </Pressable>
        )}
      </View>
      {subtitle && (
        <AppText variant="footnote" color="textSecondary">
          {subtitle}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: Spacing.four, gap: Spacing.half },
  row: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  action: { fontWeight: '600' },
});
