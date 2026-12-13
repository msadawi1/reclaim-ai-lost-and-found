/** DEV TOOL: add a sample report at any stage, or remove one. No editing. */
import { useQueryClient } from '@tanstack/react-query';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Radius, Spacing } from '@/constants/theme';
import { addSampleReport, removeSampleReport } from '@/data/sample-home-repository';
import { useHomeData } from '@/data/use-home-data';
import { useTheme } from '@/hooks/use-theme';
import { describeReport } from '@/lib/report-progress';
import { REPORT_TEMPLATES, reportFromTemplate } from '@/theme-lab/report-templates';

export function SampleReportsSection() {
  const queryClient = useQueryClient();
  const home = useHomeData();
  const refreshHome = () =>
    queryClient
      .invalidateQueries({ queryKey: ['claimant-home'] })
      .catch((error) => console.error('Live settings: could not refresh Home', error));

  return (
    <View style={styles.wrap}>
      <AppText variant="footnote" color="textSecondary">
        Add
      </AppText>
      <View style={styles.list}>
        {REPORT_TEMPLATES.map((template) => (
          <Row
            key={template.stage}
            title={template.stage}
            detail={template.report.title}
            actionLabel="Add"
            onAction={() => {
              addSampleReport(reportFromTemplate(template));
              refreshHome();
            }}
          />
        ))}
      </View>

      <AppText variant="footnote" color="textSecondary">
        On Home
      </AppText>
      {home.data && home.data.reports.length === 0 && (
        <AppText variant="subhead" color="textSecondary">
          No reports. Home shows the first-report screen.
        </AppText>
      )}
      <View style={styles.list}>
        {home.data?.reports.map((report) => (
          <Row
            key={report.id}
            title={report.title}
            detail={describeReport(report).label}
            actionLabel="Remove"
            destructive
            onAction={() => {
              removeSampleReport(report.id);
              refreshHome();
            }}
          />
        ))}
      </View>
    </View>
  );
}

type RowProps = { title: string; detail: string; actionLabel: string; destructive?: boolean; onAction: () => void };

function Row({ title, detail, actionLabel, destructive, onAction }: RowProps) {
  const theme = useTheme();
  return (
    <View style={[styles.row, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <View style={styles.text}>
        <AppText variant="subhead" style={styles.semibold}>
          {title}
        </AppText>
        <AppText variant="footnote" color="textSecondary" numberOfLines={1}>
          {detail}
        </AppText>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${actionLabel} ${title}`}
        hitSlop={8}
        onPress={onAction}
        style={({ pressed }) => [
          styles.action,
          { backgroundColor: destructive ? theme.dangerSoft : theme.accentSoft, opacity: pressed ? 0.7 : 1 },
        ]}>
        <AppText variant="footnote" style={[styles.semibold, { color: destructive ? theme.danger : theme.accentText }]}>
          {actionLabel}
        </AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: Spacing.three },
  list: { gap: Spacing.two },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    borderWidth: 1,
    borderRadius: Radius.medium,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  text: { flex: 1, gap: Spacing.half },
  semibold: { fontWeight: '600' },
  action: { borderRadius: Radius.pill, paddingHorizontal: Spacing.three, minHeight: 32, justifyContent: 'center' },
});
