import { StyleSheet, View, type DimensionValue } from 'react-native';

import { useTheme } from '@/shared/hooks/use-theme';
import { Radius, Spacing } from '@/shared/theme/theme';

function Block({ height, width = '100%', radius = Radius.medium }: { height: number; width?: DimensionValue; radius?: number }) {
  const theme = useTheme();
  return <View style={{ height, width, borderRadius: radius, backgroundColor: theme.skeleton }} />;
}

/** Loading placeholder shaped like the home layout. */
export function HomeSkeleton() {
  return (
    <View style={styles.wrap} accessibilityLabel="Loading your home" accessibilityRole="progressbar">
      <Block height={140} radius={Radius.large} />
      <Block height={50} />
      <Block height={24} width="45%" radius={Radius.small} />
      <Block height={190} radius={Radius.large} />
      <Block height={24} width="40%" radius={Radius.small} />
      <Block height={60} />
      <Block height={60} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: Spacing.four },
});
