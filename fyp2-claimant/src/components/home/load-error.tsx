import { StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { Icon, Icons } from '@/components/icon';
import { PrimaryButton } from '@/components/primary-button';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type LoadErrorProps = { title: string; message: string; onRetry: () => void };

export function LoadError({ title, message, onRetry }: LoadErrorProps) {
  const theme = useTheme();
  return (
    <Card style={styles.card}>
      <Icon name={Icons.offline} size={28} color={theme.textSecondary} />
      <AppText variant="headline">{title}</AppText>
      <AppText variant="subhead" color="textSecondary" style={styles.center}>
        {message}
      </AppText>
      <PrimaryButton label="Try again" onPress={onRetry} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', gap: Spacing.three, paddingVertical: Spacing.six },
  center: { textAlign: 'center' },
});
