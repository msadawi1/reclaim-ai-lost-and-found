import { StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/components/app-text';
import { Icon, Icons } from '@/shared/components/icon';
import { Spacing } from '@/shared/theme/theme';

import { PROGRESS_STEPS } from '../utils/report-progress';

export type TrackerColors = {
  /** Current step's dot. */
  current: string;
  /** Current step's label; kept separate so a coloured dot never carries low-contrast text. */
  currentLabel: string;
  /** Completed earlier steps and the line through them: clearly done, but quieter. */
  done: string;
  /** Lines and outlines of steps not reached yet. */
  todo: string;
  check: string;
  mutedLabel: string;
};

type ProgressTrackerProps = {
  /** Index into PROGRESS_STEPS of the current (last completed) step. */
  step: number;
  colors: TrackerColors;
};

type StepState = 'past' | 'current' | 'future';

/** Four-step status tracker (FR-8): past steps recede, the current step stands out. */
export function ProgressTracker({ step, colors }: ProgressTrackerProps) {
  const summary = `Step ${step + 1} of ${PROGRESS_STEPS.length}: ${PROGRESS_STEPS[step]}`;

  return (
    <View accessible accessibilityLabel={summary} style={styles.row}>
      {PROGRESS_STEPS.map((label, index) => {
        const state: StepState = index < step ? 'past' : index === step ? 'current' : 'future';
        const isCurrent = state === 'current';
        const isFirst = index === 0;
        const isLast = index === PROGRESS_STEPS.length - 1;
        const fill = isCurrent ? colors.current : state === 'past' ? colors.done : undefined;
        const lineColor = (reached: boolean) => (reached ? colors.done : colors.todo);
        return (
          <View key={label} style={styles.column}>
            <View style={styles.track}>
              <View style={[styles.line, { backgroundColor: isFirst ? 'transparent' : lineColor(index <= step) }]} />
              <View
                style={[
                  styles.dot,
                  isCurrent && styles.currentDot,
                  {
                    backgroundColor: fill ?? 'transparent',
                    borderColor: fill ?? colors.todo,
                  },
                ]}>
                {state !== 'future' && (
                  <Icon
                    name={Icons.check}
                    size={isCurrent ? 14 : 10}
                    color={colors.check}
                    weight="bold"
                  />
                )}
              </View>
              <View style={[styles.line, { backgroundColor: isLast ? 'transparent' : lineColor(index < step) }]} />
            </View>
            <AppText
              variant="caption"
              style={[
                styles.label,
                isCurrent && styles.currentLabel,
                { color: isCurrent ? colors.currentLabel : colors.mutedLabel },
              ]}>
              {label}
            </AppText>
          </View>
        );
      })}
    </View>
  );
}

const DOT = 18;
const CURRENT_DOT = 26;

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  column: { flex: 1, alignItems: 'center', gap: Spacing.two },
  track: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch', height: CURRENT_DOT },
  line: { flex: 1, height: 2 },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: DOT / 2,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  currentDot: { width: CURRENT_DOT, height: CURRENT_DOT, borderRadius: CURRENT_DOT / 2 },
  label: { textAlign: 'center', paddingHorizontal: Spacing.half },
  currentLabel: { fontWeight: '700' },
});
