import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/components/app-text';
import { useTheme } from '@/shared/hooks/use-theme';
import { Radius, Spacing } from '@/shared/theme/theme';

type FilterOption<T> = { label: string; value: T };

type FilterChipsProps<T extends string> = {
  label: string;
  options: FilterOption<T>[];
  /** Null means "All". */
  selected: T | null;
  onSelect: (value: T | null) => void;
};

/** One labelled, horizontally scrolling row of single-choice filter chips, starting with "All". */
export function FilterChips<T extends string>({ label, options, selected, onSelect }: FilterChipsProps<T>) {
  const theme = useTheme();
  const chips: FilterOption<T | null>[] = [{ label: 'All', value: null }, ...options];

  return (
    <View style={styles.group}>
      <AppText variant="footnote" color="textSecondary" style={styles.label}>
        {label}
      </AppText>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.scroller}
        contentContainerStyle={styles.row}>
        {chips.map((chip) => {
          const isSelected = chip.value === selected;
          return (
            <Pressable
              key={chip.value ?? 'all'}
              accessibilityRole="button"
              accessibilityLabel={`${label}: ${chip.label}`}
              accessibilityState={{ selected: isSelected }}
              onPress={() => onSelect(chip.value)}
              style={[
                styles.chip,
                isSelected
                  ? { backgroundColor: theme.accent, borderColor: theme.accent }
                  : { backgroundColor: theme.surface, borderColor: theme.border },
              ]}>
              <AppText variant="subhead" style={[styles.chipText, { color: isSelected ? theme.onAccent : theme.text }]}>
                {chip.label}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: Spacing.two },
  label: { fontWeight: '600' },
  // Bleed to the screen edges so chips scroll under the margin.
  scroller: { marginHorizontal: -Spacing.five },
  row: { gap: Spacing.two, paddingHorizontal: Spacing.five },
  chip: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  chipText: { fontWeight: '500' },
});
