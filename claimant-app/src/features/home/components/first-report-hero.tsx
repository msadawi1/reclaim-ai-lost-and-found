import { StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/components/app-text';
import { Card } from '@/shared/components/card';
import { Icons } from '@/shared/components/icon';
import { PrimaryButton } from '@/shared/components/primary-button';
import { useTheme } from '@/shared/hooks/use-theme';
import { Radius, Spacing } from '@/shared/theme/theme';

const HOW_IT_WORKS = [
  { title: 'Report it', body: 'Describe what you lost. A photo is optional.' },
  { title: 'Prove it is yours', body: 'Answer a few questions only the owner would know.' },
  { title: 'Collect it', body: 'Pick it up from the Security Department.' },
];

/** First-run hero: explains the process when the claimant has no reports yet. */
export function FirstReportHero({ onReport }: { onReport: () => void }) {
  const theme = useTheme();

  return (
    <Card style={styles.hero}>
      <AppText variant="title">Lost something on campus?</AppText>
      <AppText variant="subhead" color="textSecondary">
        Report it once. We check every found item against your report and email you when there is a match.
      </AppText>
      <View style={styles.steps}>
        {HOW_IT_WORKS.map((step, index) => (
          <View key={step.title} style={styles.step}>
            <View style={[styles.stepNumber, { backgroundColor: theme.accentSoft }]}>
              <AppText variant="footnote" style={{ color: theme.accentText, fontWeight: '700' }}>
                {index + 1}
              </AppText>
            </View>
            <View style={styles.stepText}>
              <AppText variant="headline">{step.title}</AppText>
              <AppText variant="footnote" color="textSecondary">
                {step.body}
              </AppText>
            </View>
          </View>
        ))}
      </View>
      <PrimaryButton label="Report a lost item" icon={Icons.add} onPress={onReport} />
    </Card>
  );
}

const styles = StyleSheet.create({
  hero: { gap: Spacing.three },
  steps: { gap: Spacing.four, marginVertical: Spacing.two },
  step: { flexDirection: 'row', gap: Spacing.three, alignItems: 'flex-start' },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { flex: 1, gap: Spacing.half },
});
