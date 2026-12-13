import { StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { Icon, Icons } from '@/components/icon';
import { PrimaryButton } from '@/components/primary-button';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export function LoadError({ onRetry }: { onRetry: () => void }) {
  const theme = useTheme();
  return (
    <Card style={styles.card}>
      <Icon name={Icons.offline} size={28} color={theme.textSecondary} />
      <AppText variant="headline">Could not load your reports</AppText>
      <AppText variant="subhead" color="textSecondary" style={styles.center}>
        Check your connection and try again. Your reports are safe.
      </AppText>
      <PrimaryButton label="Try again" onPress={onRetry} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', gap: Spacing.three, paddingVertical: Spacing.six },
  center: { textAlign: 'center' },
});
