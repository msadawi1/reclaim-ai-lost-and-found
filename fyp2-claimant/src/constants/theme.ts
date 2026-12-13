import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    background: '#F4F7FB',
    surface: '#FFFFFF',
    surfaceMuted: '#EBF0F7',
    text: '#111C2B',
    textSecondary: '#556274',
    border: '#DDE4EE',
    accent: '#1F4E8C',
    onAccent: '#FFFFFF',
    accentSoft: '#E2EBF7',
    accentText: '#1F4E8C',
    success: '#15803D',
    successSoft: '#DCFCE7',
    warning: '#B45309',
    warningSoft: '#FEF3C7',
    danger: '#B91C1C',
    dangerSoft: '#FEE2E2',
    skeleton: '#DDE4EE',
    shadow: 'rgba(17, 28, 43, 0.07)',
    band: '#1F4E8C',
    /** Focus outline for controls on the band: distinct from both the band and the control fill. */
    focusOnBand: '#4D86D6',
    bandDanger: '#B91C1C',
    onBand: '#FFFFFF',
    onBandMuted: 'rgba(255, 255, 255, 0.85)',
    onBandSuccess: '#4ADE80',
  },
  dark: {
    background: '#0A111C',
    surface: '#121B29',
    surfaceMuted: '#1A2536',
    text: '#EEF3F9',
    textSecondary: '#A0AEC2',
    border: '#263347',
    accent: '#4D86D6',
    onAccent: '#FFFFFF',
    accentSoft: '#17294A',
    accentText: '#A9C8F2',
    success: '#4ADE80',
    successSoft: '#14301F',
    warning: '#FBBF24',
    warningSoft: '#3A2A0C',
    danger: '#F87171',
    dangerSoft: '#3B1717',
    skeleton: '#263347',
    shadow: 'rgba(0, 0, 0, 0.35)',
    band: '#1D4479',
    focusOnBand: '#74A3E5',
    bandDanger: '#991B1B',
    onBand: '#FFFFFF',
    onBandMuted: 'rgba(255, 255, 255, 0.85)',
    onBandSuccess: '#4ADE80',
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
