import { StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/components/app-text';
import { useTheme } from '@/shared/hooks/use-theme';
import { Spacing } from '@/shared/theme/theme';

/** Placeholder for screens that have not been designed yet. */
export function ComingNext({ title }: { title: string }) {
  const theme = useTheme();
  return (
    <View style={[styles.wrap, { backgroundColor: theme.background }]}>
      <AppText variant="title">{title}</AppText>
      <AppText variant="subhead" color="textSecondary">
        Not built yet. This screen comes in a later step.
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.two, padding: Spacing.six },
});
