import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/components/app-text';
import { Card } from '@/shared/components/card';
import { Icon, Icons } from '@/shared/components/icon';
import { useTheme } from '@/shared/hooks/use-theme';
import { withAlpha } from '@/shared/lib/with-alpha';
import type { CollectionPoint, LostItemReportSummary } from '@/shared/schemas/lost-report';
import { Radius, Spacing, type ThemeColors } from '@/shared/theme/theme';

import { describeReport, type ReportSection, type Tone } from '../utils/report-progress';
import { CollectionDetails } from './collection-details';
import { ProgressTracker, type TrackerColors } from './progress-tracker';

type BandStyle = {
  background: string;
  title: string;
  body: string;
  button: string;
  buttonText: string;
  tracker: TrackerColors;
};

function bandFor(tone: Tone, theme: ThemeColors): BandStyle {
  // `label` is the text colour that reads on this band: it follows the band, so it may be white or ink.
  const solid = (background: string, label: string): BandStyle => ({
    background,
    title: label,
    body: withAlpha(label, 0.85),
    button: label,
    buttonText: background,
    tracker: {
      current: label,
      currentLabel: label,
      done: withAlpha(label, 0.7),
      todo: withAlpha(label, 0.5),
      check: background,
      mutedLabel: withAlpha(label, 0.85),
    },
  });

  // Action and good news share the brand band; waiting is calm; only a real problem gets its own colour.
  switch (tone) {
    case 'accent':
    case 'success':
      return solid(theme.band, theme.onBand);
    case 'danger':
      return solid(theme.bandDanger, theme.onBandDanger);
    case 'neutral':
      return {
        background: theme.accentSoft,
        title: theme.text,
        body: theme.textSecondary,
        button: theme.accent,
        buttonText: theme.onAccent,
        tracker: {
          current: theme.accent,
          currentLabel: theme.accentText,
          done: theme.textSecondary,
          todo: theme.textSecondary,
          check: theme.onAccent,
          mutedLabel: theme.textSecondary,
        },
      };
  }
}

type ReportCardProps = {
  report: LostItemReportSummary;
  collectionPoint: CollectionPoint;
  isNew: boolean;
  onOpen: (section: ReportSection) => void;
};

export function ReportCard({ report, collectionPoint, isNew, onOpen }: ReportCardProps) {
  const theme = useTheme();
  const progress = describeReport(report);
  const band = bandFor(progress.tone, theme);
  const isReady = progress.marker === 'ready';
  const tracker = isReady ? { ...band.tracker, current: theme.onBandSuccess } : band.tracker;
  const action = progress.action;

  return (
    <Card style={styles.card}>
      <View style={[styles.band, { backgroundColor: band.background }]}>
        {/* Summary and action are siblings: nested buttons hide the inner one from screen readers. */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${report.title}, lost ${report.lostOn}. ${progress.label}. Open report`}
          onPress={() => onOpen('overview')}
          style={({ pressed }) => [styles.summary, { opacity: pressed ? 0.75 : 1 }]}>
          <View style={styles.identity}>
            {isNew && (
              <View style={[styles.newChip, { backgroundColor: band.button }]}>
                <AppText variant="caption" style={{ color: band.buttonText, fontWeight: '700' }}>
                  New
                </AppText>
              </View>
            )}
            <AppText variant="subhead" numberOfLines={1} style={[styles.itemName, { color: band.title }]}>
              {report.title}
            </AppText>
            <AppText variant="footnote" style={{ color: band.body }}>
              · Lost {report.lostOn}
            </AppText>
            <View style={styles.grow} />
            <Icon name={Icons.chevronRight} size={13} color={band.body} />
          </View>

          <View style={styles.headlineRow}>
            {progress.marker === 'ready' && (
              <View style={[styles.marker, { backgroundColor: band.button }]}>
                <Icon name={Icons.collect} size={13} color={band.buttonText} />
              </View>
            )}
            {progress.marker === 'match' && (
              <View style={[styles.marker, { backgroundColor: band.button }]}>
                <Icon name={Icons.sparkle} size={12} color={band.buttonText} weight="bold" />
              </View>
            )}
            <AppText variant="title" accessibilityRole="header" style={[styles.grow, { color: band.title }]}>
              {progress.headline}
            </AppText>
          </View>
          <AppText variant="subhead" style={{ color: band.body }}>
            {progress.message}
          </AppText>
          <ProgressTracker step={progress.step} colors={tracker} />
        </Pressable>

        {action && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${action.label} for ${report.title}`}
            onPress={() => onOpen(action.section)}
            style={({ pressed }) => [styles.action, { backgroundColor: band.button, opacity: pressed ? 0.85 : 1 }]}>
            <AppText variant="headline" style={{ color: band.buttonText }}>
              {action.label}
            </AppText>
            <Icon name={Icons.chevronRight} size={14} color={band.buttonText} weight="semibold" />
          </Pressable>
        )}
      </View>

      {progress.readyToCollect && report.activeCase && (
        <View style={styles.body}>
          <CollectionDetails point={collectionPoint} caseId={report.activeCase.id} />
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: 0, overflow: 'hidden' },
  band: { padding: Spacing.five, gap: Spacing.three },
  summary: { gap: Spacing.three },
  identity: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  itemName: { flexShrink: 1, fontWeight: '600' },
  newChip: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    borderRadius: Radius.pill,
  },
  headlineRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  marker: {
    width: 22,
    height: 22,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grow: { flex: 1 },
  action: {
    minHeight: 48,
    borderRadius: Radius.medium,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.one,
    marginTop: Spacing.one,
  },
  body: { padding: Spacing.four },
});
