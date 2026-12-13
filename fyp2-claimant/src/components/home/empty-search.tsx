import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { NoResultsIllustration } from '@/components/illustrations/no-results';
import { PrimaryButton } from '@/components/primary-button';
import { Spacing } from '@/constants/theme';

type EmptySearchProps = {
  query: string;
  tip: string;
  onReport: () => void;
};

/** No search results: illustration, what happened, one tip, and the way forward. */
export function EmptySearch({ query, tip, onReport }: EmptySearchProps) {
  return (
    <View style={styles.wrap}>
      <NoResultsIllustration size={200} />
      <View style={styles.text}>
        <AppText variant="title" accessibilityRole="header" style={styles.center}>
          No results for “{query}”
        </AppText>
        <AppText variant="subhead" color="textSecondary" style={styles.center}>
          {tip}
        </AppText>
      </View>
      <View style={styles.action}>
        <PrimaryButton label="Report a lost item" onPress={onReport} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: Spacing.six, paddingTop: Spacing.four, paddingHorizontal: Spacing.four },
  text: { gap: Spacing.two },
  center: { textAlign: 'center' },
  action: { alignSelf: 'stretch', paddingHorizontal: Spacing.six },
});
