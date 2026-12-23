/**
 * DEV TOOL: Live settings. Opens as a half-height sheet over Home so sample report changes show live
 * on the real screen.
 */
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/components/app-text';
import { useTheme } from '@/shared/hooks/use-theme';
import { Spacing } from '@/shared/theme/theme';
import { SampleReportsSection } from '@/theme-lab/sample-reports-section';

export default function LiveSettingsScreen() {
  const router = useRouter();
  const theme = useTheme();

  return (
    <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.scroll}>
      <View style={styles.headerRow}>
        <AppText variant="title">Live settings</AppText>
        <Pressable accessibilityRole="button" hitSlop={8} onPress={() => router.back()}>
          <AppText variant="subhead" color="accentText" style={styles.semibold}>
            Done
          </AppText>
        </Pressable>
      </View>
      <AppText variant="footnote" color="textSecondary">
        Changes apply live to the screen behind. Drag the sheet down to see more of it.
      </AppText>

      <View style={styles.section}>
        <AppText variant="headline">Sample reports</AppText>
        <SampleReportsSection />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: Spacing.five,
    gap: Spacing.five,
    paddingBottom: Spacing.eight * 2,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  semibold: { fontWeight: '600' },
  section: { gap: Spacing.three },
});
