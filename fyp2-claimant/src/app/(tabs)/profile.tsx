import NativeSegmentedControl, {
  type SegmentedControlProps,
} from '@react-native-segmented-control/segmented-control';
import type { ComponentType } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useAppearancePreference, type AppearancePreference } from '@/lib/appearance';

// The package's bundled class typings predate RN 0.88's types; the runtime component is fine.
const SegmentedControl = NativeSegmentedControl as unknown as ComponentType<SegmentedControlProps>;

const OPTIONS: { label: string; value: AppearancePreference }[] = [
  { label: 'System', value: 'system' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
];

export default function ProfileScreen() {
  const theme = useTheme();
  const { preference, setPreference } = useAppearancePreference();
  const selectedIndex = OPTIONS.findIndex((o) => o.value === preference);

  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.scroll}>
        <View style={styles.column}>
          <AppText variant="largeTitle" accessibilityRole="header">
            Profile
          </AppText>

          <View style={styles.section}>
            <AppText variant="title">Appearance</AppText>
            <Card style={styles.card}>
              <SegmentedControl
                values={OPTIONS.map((o) => o.label)}
                selectedIndex={selectedIndex}
                onChange={(event) => {
                  const option = OPTIONS[event.nativeEvent.selectedSegmentIndex];
                  setPreference(option.value).catch((error) =>
                    console.error('Could not save appearance preference', error),
                  );
                }}
                accessibilityLabel="Appearance"
              />
              <AppText variant="footnote" color="textSecondary">
                System follows your phone’s light or dark setting.
              </AppText>
            </Card>
          </View>

          <AppText variant="footnote" color="textSecondary">
            Account details and notification settings come in a later step.
          </AppText>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { paddingBottom: BottomTabInset + Spacing.six },
  column: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.five,
    paddingTop: Spacing.three,
    gap: Spacing.five,
  },
  section: { gap: Spacing.three },
  card: { gap: Spacing.three },
});
