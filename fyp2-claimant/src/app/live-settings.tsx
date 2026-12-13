/**
 * DEV TOOL: Live settings. Opens as a half-height sheet over Home so sample reports, palette and font
 * changes show live on the real screen. Export the winner and bake it into theme.ts.
 */
import * as Font from 'expo-font';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import ColorPicker, { BrightnessSlider, Panel3, Preview } from 'reanimated-color-picker';

import { AppText } from '@/components/app-text';
import { SegmentedControl } from '@/components/segmented-control';
import { Colors, Radius, Spacing, type ThemeColors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTheme } from '@/hooks/use-theme';
import { useAppearancePreference } from '@/lib/appearance';
import { FONT_OPTIONS } from '@/theme-lab/fonts';
import { EDITABLE_TOKENS, THEME_PRESETS, type EditableToken } from '@/theme-lab/presets';
import { SampleReportsSection } from '@/theme-lab/sample-reports-section';
import { useThemeLab } from '@/theme-lab/theme-lab-provider';

type Scheme = 'light' | 'dark';

function changedTokens(base: ThemeColors, resolved: ThemeColors) {
  return Object.fromEntries(
    Object.entries(resolved).filter(([key, value]) => base[key as keyof ThemeColors] !== value),
  );
}

export default function LiveSettingsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const lab = useThemeLab();
  const scheme: Scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const { setPreference } = useAppearancePreference();
  const [token, setToken] = useState<EditableToken>('band');
  const [previewsReady, setPreviewsReady] = useState(false);

  // Load one weight of every candidate so each font name can preview itself.
  useEffect(() => {
    const previews = FONT_OPTIONS.flatMap((f) => (f.faces ? [[f.faces[600].family, f.faces[600].source]] : []));
    Font.loadAsync(Object.fromEntries(previews))
      .then(() => setPreviewsReady(true))
      .catch((error) => console.error('Live settings: could not load font previews', error));
  }, []);

  const resolvedFor = (s: Scheme): ThemeColors => ({
    ...Colors[s],
    ...lab.preset[s],
    ...lab.overrides[s],
  });

  const exportTheme = () => {
    const payload = {
      preset: lab.preset.name,
      font: lab.font.name,
      light: changedTokens(Colors.light, resolvedFor('light')),
      dark: changedTokens(Colors.dark, resolvedFor('dark')),
    };
    Share.share({ message: JSON.stringify(payload, null, 2) }).catch((error) =>
      console.error('Live settings: could not share theme', error),
    );
  };

  return (
    <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.scroll}>
      <View style={styles.headerRow}>
        <AppText variant="title">Live settings</AppText>
        <View style={styles.headerActions}>
          <Pressable accessibilityRole="button" hitSlop={8} onPress={lab.reset}>
            <AppText variant="subhead" color="accentText" style={styles.semibold}>
              Reset theme
            </AppText>
          </Pressable>
          <Pressable accessibilityRole="button" hitSlop={8} onPress={() => router.back()}>
            <AppText variant="subhead" color="accentText" style={styles.semibold}>
              Done
            </AppText>
          </Pressable>
        </View>
      </View>
      <AppText variant="footnote" color="textSecondary">
        Changes apply live to the screen behind. Drag the sheet down to see more of it.
      </AppText>

      <Section title="Editing">
        <SegmentedControl
          values={['Light', 'Dark']}
          selectedIndex={scheme === 'dark' ? 1 : 0}
          onChange={(e) =>
            setPreference(e.nativeEvent.selectedSegmentIndex === 1 ? 'dark' : 'light').catch((error) =>
              console.error('Live settings: could not switch appearance', error),
            )
          }
        />
      </Section>

      <Section title="Sample reports">
        <SampleReportsSection />
      </Section>

      <Section title="Ready-made themes">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.presetRow}>
          {THEME_PRESETS.map((preset) => {
            const colors = { ...Colors[scheme], ...preset[scheme] };
            const selected = preset.id === lab.preset.id;
            return (
              <Pressable
                key={preset.id}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => lab.setPreset(preset.id)}
                style={[
                  styles.preset,
                  {
                    backgroundColor: theme.surface,
                    borderColor: selected ? theme.accent : theme.border,
                  },
                ]}>
                <View style={styles.swatches}>
                  {[colors.band, colors.accent, colors.accentSoft, colors.background].map((c, i) => (
                    <View key={i} style={[styles.swatch, { backgroundColor: c, borderColor: theme.border }]} />
                  ))}
                </View>
                <AppText variant="footnote" style={styles.semibold}>
                  {preset.name}
                </AppText>
              </Pressable>
            );
          })}
        </ScrollView>
      </Section>

      <Section title="Colours">
        <View style={styles.tokenGrid}>
          {EDITABLE_TOKENS.map((t) => {
            const selected = t === token;
            return (
              <Pressable
                key={t}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setToken(t)}
                style={[
                  styles.tokenChip,
                  {
                    backgroundColor: theme.surface,
                    borderColor: selected ? theme.accent : theme.border,
                  },
                ]}>
                <View style={[styles.tokenDot, { backgroundColor: theme[t], borderColor: theme.border }]} />
                <AppText variant="caption">{t}</AppText>
              </Pressable>
            );
          })}
        </View>
        <ColorPicker
          key={`${scheme}-${token}`}
          value={theme[token]}
          onCompleteJS={(color) => lab.setColor(scheme, token, color.hex.slice(0, 7))}
          style={styles.picker}>
          <Preview hideInitialColor />
          <Panel3 style={styles.wheel} />
          <BrightnessSlider />
        </ColorPicker>
      </Section>

      <Section title="Font">
        {FONT_OPTIONS.map((font) => {
          const selected = font.id === lab.font.id;
          const previewFamily = previewsReady && font.faces ? font.faces[600].family : undefined;
          return (
            <Pressable
              key={font.id}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              disabled={lab.fontLoading}
              onPress={() =>
                lab.setFont(font.id).catch((error) => console.error('Live settings: could not load font', error))
              }
              style={[
                styles.fontRow,
                {
                  backgroundColor: theme.surface,
                  borderColor: selected ? theme.accent : theme.border,
                },
              ]}>
              <AppText
                variant="headline"
                style={previewFamily ? { fontFamily: previewFamily, fontWeight: 'normal' } : undefined}>
                {font.name}
              </AppText>
              <AppText variant="footnote" color="textSecondary">
                {selected ? 'In use' : 'Ready to collect · 2 possible matches'}
              </AppText>
            </Pressable>
          );
        })}
      </Section>

      <Pressable
        accessibilityRole="button"
        onPress={exportTheme}
        style={[styles.export, { backgroundColor: theme.accent }]}>
        <AppText variant="headline" style={{ color: theme.onAccent }}>
          Share theme values
        </AppText>
      </Pressable>
    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <AppText variant="headline">{title}</AppText>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: Spacing.five,
    gap: Spacing.five,
    paddingBottom: Spacing.eight * 2,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerActions: { flexDirection: 'row', gap: Spacing.five },
  semibold: { fontWeight: '600' },
  section: { gap: Spacing.three },
  presetRow: { gap: Spacing.three },
  preset: {
    borderWidth: 2,
    borderRadius: Radius.medium,
    padding: Spacing.three,
    gap: Spacing.two,
    width: 132,
  },
  swatches: { flexDirection: 'row', gap: Spacing.one },
  swatch: {
    width: 22,
    height: 22,
    borderRadius: Radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  tokenGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  tokenChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderWidth: 2,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.three,
    minHeight: 36,
  },
  tokenDot: {
    width: 16,
    height: 16,
    borderRadius: Radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  picker: { gap: Spacing.four, alignItems: 'center' },
  wheel: { width: 240 },
  fontRow: {
    borderWidth: 2,
    borderRadius: Radius.medium,
    padding: Spacing.three,
    gap: Spacing.half,
  },
  export: {
    minHeight: 50,
    borderRadius: Radius.medium,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
