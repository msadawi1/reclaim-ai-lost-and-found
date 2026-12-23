import { useEffect, useRef, type ComponentRef } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import Animated, {
  Easing,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { AppText } from '@/shared/components/app-text';
import { Icon, Icons } from '@/shared/components/icon';
import { useFontStyle } from '@/shared/hooks/use-font-style';
import { useTheme } from '@/shared/hooks/use-theme';
import { Radius, Spacing, Type } from '@/shared/theme/theme';

import { useTypewriter } from '../hooks/use-typewriter';

// Examples only use item type or found location, the only searchable fields (FR-4).
const EXAMPLES = ['umbrella', 'library', 'earphones', 'student centre', 'keys'] as const;
const FOCUSED_PLACEHOLDER = 'Search by item type or place';
const CANCEL_WIDTH = 72;
const MOTION = { duration: 240, easing: Easing.out(Easing.cubic) };

type SearchFieldProps = {
  value: string;
  active: boolean;
  onChangeText: (text: string) => void;
  onFocus: () => void;
  onCancel: () => void;
};

/** Sits on the home header band, so its Cancel is drawn for that surface. */
export function SearchField({ value, active, onChangeText, onFocus, onCancel }: SearchFieldProps) {
  const theme = useTheme();
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const reduceMotion = useReducedMotion();
  const inputFont = useFontStyle(Type.body.fontWeight);

  const idle = !active && value.length === 0;
  const typed = useTypewriter(EXAMPLES, idle && !reduceMotion);
  const placeholder = active ? FOCUSED_PLACEHOLDER : `Search “${typed}”`;

  const progress = useSharedValue(active ? 1 : 0);
  useEffect(() => {
    progress.value = withTiming(active ? 1 : 0, reduceMotion ? { duration: 0 } : MOTION);
  }, [active, progress, reduceMotion]);

  const fieldStyle = useAnimatedStyle(() => ({
    // Unfocused the border matches the fill (no visible edge); focused it is a crisp accent line.
    borderColor: interpolateColor(progress.value, [0, 1], [theme.surface, theme.focusOnBand]),
  }));
  const cancelStyle = useAnimatedStyle(() => ({
    width: progress.value * CANCEL_WIDTH,
    opacity: progress.value,
  }));

  const cancel = () => {
    inputRef.current?.blur();
    onCancel();
  };

  return (
    <View style={styles.row}>
      <Animated.View style={[styles.field, { backgroundColor: theme.surface }, fieldStyle]}>
        <Icon name={Icons.search} size={22} color={active ? theme.accentText : theme.textSecondary} />
        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onChangeText}
          onFocus={onFocus}
          placeholder={placeholder}
          placeholderTextColor={theme.textSecondary}
          accessibilityLabel="Search found items by item type or found location"
          returnKeyType="search"
          autoCorrect={false}
          style={[styles.input, { color: theme.text }, inputFont]}
        />
        {value.length > 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            hitSlop={12}
            onPress={() => onChangeText('')}>
            <Icon name={Icons.clear} size={18} color={theme.textSecondary} />
          </Pressable>
        )}
      </Animated.View>
      <Animated.View style={[styles.cancelWrap, cancelStyle]} pointerEvents={active ? 'auto' : 'none'}>
        <Pressable accessibilityRole="button" hitSlop={8} onPress={cancel} style={styles.cancel}>
          <AppText variant="body" color="onBand" style={styles.cancelLabel} numberOfLines={1}>
            Cancel
          </AppText>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  field: {
    flex: 1,
    minHeight: 48,
    borderWidth: 2,
    borderRadius: Radius.medium,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.four,
  },
  input: { ...Type.body, flex: 1, paddingVertical: Spacing.three },
  cancelWrap: { overflow: 'hidden', alignItems: 'flex-end' },
  cancel: { minHeight: 44, width: CANCEL_WIDTH - Spacing.three, justifyContent: 'center', alignItems: 'flex-end' },
  cancelLabel: { fontWeight: '600' },
});
