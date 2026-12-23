import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/components/app-text';
import { useTheme } from '@/shared/hooks/use-theme';
import { Spacing } from '@/shared/theme/theme';

/** Placeholder until the report form is built; shows any prefill passed from a found item. */
export function SubmitReportScreen() {
  const theme = useTheme();
  const { itemType, location } = useLocalSearchParams<{ itemType?: string; location?: string }>();

  return (
    <View style={[styles.wrap, { backgroundColor: theme.background }]}>
      <AppText variant="title">Report a lost item</AppText>
      <AppText variant="subhead" color="textSecondary" style={styles.center}>
        Not built yet. This screen comes in a later step.
      </AppText>
      {itemType && (
        <AppText variant="footnote" color="textSecondary" style={styles.center}>
          Prefilled from a found item: {itemType}
          {location ? `, around ${location}` : ''}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.two, padding: Spacing.six },
  center: { textAlign: 'center' },
});
