import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { CollectionDetails } from '@/components/home/collection-details';
import { ProgressTracker, type TrackerColors } from '@/components/home/progress-tracker';
import { Icon, Icons } from '@/components/icon';
import { ItemTypeIcon } from '@/components/item-type-icon';
import { Radius, Spacing, type ThemeColors } from '@/constants/theme';
import type { CollectionPoint, LostItemReportSummary } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';
import { describeReport, type Tone } from '@/lib/report-progress';

type BandStyle = { background: string; title: string; body: string; button: string; buttonText: string; tracker: TrackerColors };

function bandFor(tone: Tone, theme: ThemeColors): BandStyle {
  const solid = (background: string): BandStyle => ({
    background,
    title: theme.onBand,
    body: theme.onBandMuted,
    button: theme.onBand,
    buttonText: background,
    tracker: {
      current: theme.onBand,
      done: 'rgba(255,255,255,0.6)',
      todo: 'rgba(255,255,255,0.28)',
      check: background,
      mutedLabel: theme.onBandMuted,
    },
  });

  // Good news and progress share the brand band; only a real problem gets its own colour.
  switch (tone) {
    case 'accent':
    case 'success':
    case 'warning':
      return solid(theme.accent);
    case 'danger':
      return solid(theme.bandDanger);
    case 'neutral':
      return {
        background: theme.accentSoft,
        title: theme.text,
        body: theme.textSecondary,
        button: theme.accent,
        buttonText: theme.onAccent,
        tracker: {
          current: theme.accent,
          done: theme.textSecondary,
          todo: theme.border,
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
  onOpen: () => void;
};

export function ReportCard({ report, collectionPoint, isNew, onOpen }: ReportCardProps) {
  const theme = useTheme();
  const progress = describeReport(report);
  const band = bandFor(progress.tone, theme);

  return (
    <Card style={styles.card}>
      <View style={[styles.band, { backgroundColor: band.background }]}>
        <View style={styles.bandTop}>
          {isNew && (
            <View style={[styles.newChip, { backgroundColor: band.button }]}>
              <AppText variant="caption" style={{ color: band.buttonText, fontWeight: '700' }}>
                New
              </AppText>
            </View>
          )}
          <AppText variant="footnote" style={{ color: band.body }}>
            {report.title}
          </AppText>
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
        <ProgressTracker
          step={progress.step}
          colors={progress.marker === 'ready' ? { ...band.tracker, current: theme.onBandSuccess } : band.tracker}
        />
        {progress.actionLabel && (
          <Pressable
            accessibilityRole="button"
            onPress={onOpen}
            style={({ pressed }) => [styles.action, { backgroundColor: band.button, opacity: pressed ? 0.85 : 1 }]}>
            <AppText variant="headline" style={{ color: band.buttonText }}>
              {progress.actionLabel}
            </AppText>
            <Icon name={Icons.chevronRight} size={14} color={band.buttonText} weight="semibold" />
          </Pressable>
        )}
      </View>

      <View style={styles.body}>
        {progress.readyToCollect && report.activeCase && (
          <CollectionDetails point={collectionPoint} caseId={report.activeCase.id} />
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${report.title}, report ${report.id}, ${progress.label}. Open report`}
          onPress={onOpen}
          style={({ pressed }) => [styles.footer, { opacity: pressed ? 0.7 : 1 }]}>
          <ItemTypeIcon type={report.itemType} size={36} />
          <View style={styles.footerText}>
            <AppText variant="subhead" style={styles.semibold} numberOfLines={1}>
              Report #{report.id}
            </AppText>
            <AppText variant="footnote" color="textSecondary" numberOfLines={1}>
              {report.lostLocation} · {report.lostOn}
            </AppText>
          </View>
          <Icon name={Icons.chevronRight} size={14} color={theme.textSecondary} />
        </Pressable>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: 0, overflow: 'hidden' },
  band: { padding: Spacing.five, gap: Spacing.three },
  bandTop: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  headlineRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  marker: { width: 22, height: 22, borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center' },
  grow: { flex: 1 },
  newChip: { paddingHorizontal: Spacing.two, paddingVertical: Spacing.half, borderRadius: Radius.pill },
  action: {
    minHeight: 48,
    borderRadius: Radius.medium,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.one,
    marginTop: Spacing.one,
  },
  body: { padding: Spacing.four, gap: Spacing.three },
  footer: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, minHeight: 44 },
  footerText: { flex: 1, gap: Spacing.half },
  semibold: { fontWeight: '600' },
});
