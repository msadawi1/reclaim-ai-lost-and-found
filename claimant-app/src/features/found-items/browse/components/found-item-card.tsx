import { formatDistanceToNowStrict } from 'date-fns';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/shared/components/app-text';
import { Card } from '@/shared/components/card';
import { Icon, Icons } from '@/shared/components/icon';
import { useTheme } from '@/shared/hooks/use-theme';
import { formatShortAge } from '@/shared/lib/format-age';
import { capitalise } from '@/shared/lib/text';
import type { FoundItemListing } from '@/shared/schemas/found-item';
import { Radius, Spacing } from '@/shared/theme/theme';

const PHOTO_SIZE = 72;
const PHOTO_BLUR = 14;

type FoundItemCardProps = {
  item: FoundItemListing;
  onPress: () => void;
};

/** Pre-verification listing: item type, found location and a blurred photo. Tapping starts a report. */
export function FoundItemCard({ item, onPress }: FoundItemCardProps) {
  const theme = useTheme();
  const type = capitalise(item.itemType);
  const foundAt = new Date(item.foundAt);
  const foundAgo = formatDistanceToNowStrict(foundAt, { addSuffix: true });

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${type}, found at ${item.foundLocation}, ${foundAgo}`}
      accessibilityHint="Report this as your lost item"
      onPress={onPress}
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
      <Card style={styles.card}>
        {/* Blurred so colour and distinctive marks stay for the owner to prove (see FoundItemListing.photo). */}
        <Image
          source={item.photo}
          blurRadius={PHOTO_BLUR}
          contentFit="cover"
          style={[styles.photo, { backgroundColor: theme.surfaceMuted }]}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        />
        <View style={styles.text}>
          <AppText variant="headline" numberOfLines={1}>
            {type}
          </AppText>
          <View style={styles.location}>
            <Icon name={Icons.location} size={14} color={theme.textSecondary} />
            <AppText variant="subhead" color="textSecondary" numberOfLines={1} style={styles.grow}>
              {item.foundLocation}
            </AppText>
          </View>
        </View>
        <AppText variant="footnote" color="textSecondary" style={styles.age}>
          {formatShortAge(foundAt)}
        </AppText>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: Spacing.four, padding: Spacing.three },
  photo: { width: PHOTO_SIZE, height: PHOTO_SIZE, borderRadius: Radius.medium },
  text: { flex: 1, gap: Spacing.one },
  location: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one },
  grow: { flex: 1 },
  age: { fontVariant: ['tabular-nums'] },
});
