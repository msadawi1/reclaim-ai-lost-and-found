import { StyleSheet } from 'react-native';

import { AppText } from '@/shared/components/app-text';
import { Card } from '@/shared/components/card';
import { Icon, Icons } from '@/shared/components/icon';
import { PrimaryButton } from '@/shared/components/primary-button';
import { useTheme } from '@/shared/hooks/use-theme';
import { Spacing } from '@/shared/theme/theme';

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
