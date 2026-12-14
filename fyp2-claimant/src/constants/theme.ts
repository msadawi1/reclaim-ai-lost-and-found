import '@/global.css';

import { Platform } from 'react-native';

/**
 * "Ocean Orchid": Ocean blue (#034EA2) carries the band and structure; orchid (#EC51C7, a hand-tuned
 * complement) carries actions. Tints and text were calculated from those two colours (OKLCH) and baked in.
 */
export const Colors = {
  light: {
    background: '#F3F7FC',
    surface: '#FFFFFF',
    surfaceMuted: '#EAF0FA',
    text: '#0D1C30',
    textSecondary: '#51627A',
    border: '#DBE5F2',
    /** Fill for filled buttons and selected chips. */
    accent: '#EC51C7',
    onAccent: '#35182D',
    accentSoft: '#FFEAFC',
    /** Orchid for text and icons on light surfaces; the fill colour itself is too light to read there. */
    accentText: '#C221A1',
    success: '#15803D',
    successSoft: '#DCFCE7',
    warning: '#B45309',
    warningSoft: '#FEF3C7',
    danger: '#B91C1C',
    dangerSoft: '#FEE2E2',
    skeleton: '#DBE5F2',
    shadow: 'rgba(13, 28, 48, 0.07)',
    band: '#034EA2',
    /** Focus outline for controls on the band: distinct from both the band and the control fill. */
    focusOnBand: '#5A9CF7',
    bandDanger: '#B91C1C',
    /** Label on the danger band. */
    onBandDanger: '#FFFFFF',
    onBand: '#FFFFFF',
    onBandMuted: 'rgba(255, 255, 255, 0.85)',
    onBandSuccess: '#22C55E',
  },
  dark: {
    background: '#071220',
    surface: '#0E1C2E',
    surfaceMuted: '#16263C',
    text: '#EDF3FB',
    textSecondary: '#9BAEC9',
    border: '#21344E',
    accent: '#EC51C7',
    onAccent: '#35182D',
    accentSoft: '#661954',
    accentText: '#FF69DE',
    success: '#4ADE80',
    successSoft: '#14301F',
    warning: '#FBBF24',
    warningSoft: '#3A2A0C',
    danger: '#F87171',
    dangerSoft: '#3B1717',
    skeleton: '#21344E',
    shadow: 'rgba(0, 0, 0, 0.35)',
    band: '#034EA2',
    focusOnBand: '#60A2FE',
    bandDanger: '#991B1B',
    onBandDanger: '#FFFFFF',
    onBand: '#FFFFFF',
    onBandMuted: 'rgba(255, 255, 255, 0.85)',
    onBandSuccess: '#22C55E',
  },
} as const;

export type ThemeColors = Record<keyof (typeof Colors)['light'], string>;

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 12,
  four: 16,
  five: 20,
  six: 24,
  eight: 32,
} as const;

export const Radius = {
  small: 10,
  medium: 14,
  large: 18,
  pill: 999,
} as const;

/** Text styles follow the platform type ramps (iOS text styles / Material type scale). */
export const Type = {
  largeTitle: { fontSize: 28, lineHeight: 34, fontWeight: '700' },
  title: { fontSize: 20, lineHeight: 25, fontWeight: '600' },
  headline: { fontSize: 17, lineHeight: 22, fontWeight: '600' },
  body: { fontSize: 16, lineHeight: 22, fontWeight: '400' },
  subhead: { fontSize: 15, lineHeight: 20, fontWeight: '400' },
  footnote: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
} as const;

/** Space the scroll content leaves for the tab bar where the OS does not inset it for us. */
export const BottomTabInset = Platform.select({ ios: 0, android: 80, default: 88 });

export const MaxContentWidth = 640;

/** Secondary controls on the band are a faint wash of the band's label colour (onBand). */
export const BandControlAlpha = 0.14;
