import { StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/components/app-text';
import { Icon, Icons } from '@/shared/components/icon';
import { PrimaryButton } from '@/shared/components/primary-button';
import { useTheme } from '@/shared/hooks/use-theme';
import type { CollectionPoint } from '@/shared/schemas/lost-report';
import { Radius, Spacing } from '@/shared/theme/theme';

import { openInGoogleMaps } from '../utils/maps';

type CollectionDetailsProps = {
  point: CollectionPoint;
  caseId: string;
};

export function CollectionDetails({ point, caseId }: CollectionDetailsProps) {
  const theme = useTheme();

  return (
    <View style={[styles.box, { backgroundColor: theme.surfaceMuted }]}>
      <View style={styles.line}>
        <Icon name={Icons.location} size={18} color={theme.accentText} />
        <AppText variant="headline" style={styles.grow}>
          {point.name}
        </AppText>
      </View>
      <View style={styles.line}>
        <Icon name={Icons.clock} size={18} color={theme.accentText} />
        <AppText variant="subhead" style={styles.grow}>
          {point.hours}
        </AppText>
      </View>
      <AppText variant="footnote">
        Bring your MMU ID and quote case <AppText variant="footnote" style={styles.bold}>#{caseId}</AppText>.
      </AppText>
      <PrimaryButton
        label="Open in Maps"
        icon={Icons.map}
        variant="outlined"
        onPress={() => openInGoogleMaps(point.mapsQuery).catch((error) => console.error('Could not open maps', error))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: Radius.medium, padding: Spacing.four, gap: Spacing.three },
  line: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  grow: { flex: 1 },
  bold: { fontWeight: '700' },
});
