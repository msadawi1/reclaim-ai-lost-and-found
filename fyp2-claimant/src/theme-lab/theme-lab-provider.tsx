/**
 * DEV TOOL: Theme Lab state. Lets the team try palettes and fonts live on a device,
 * then export the winner into constants/theme.ts. Inactive in production builds.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Font from 'expo-font';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { fontMap } from '@/constants/fonts';
import type { ThemeColors } from '@/constants/theme';
import { FONT_OPTIONS, type FontOption } from '@/theme-lab/fonts';
import { THEME_PRESETS, type Palette, type ThemePreset } from '@/theme-lab/presets';

type Scheme = 'light' | 'dark';

type LabState = {
  presetId: string;
  overrides: Record<Scheme, Palette>;
  fontId: string;
};

type ThemeLab = {
  enabled: boolean;
  preset: ThemePreset;
  overrides: Record<Scheme, Palette>;
  font: FontOption;
  fontLoading: boolean;
  setPreset: (id: string) => void;
  setColor: (scheme: Scheme, token: keyof ThemeColors, hex: string) => void;
  setFont: (id: string) => Promise<void>;
  reset: () => void;
};

const STORAGE_KEY = 'theme-lab';
const DEFAULT_STATE: LabState = {
  presetId: THEME_PRESETS[0].id,
  overrides: { light: {}, dark: {} },
  fontId: 'outfit',
};

const ThemeLabContext = createContext<ThemeLab | null>(null);

async function loadFontFaces(font: FontOption) {
  if (!font.faces) return;
  await Font.loadAsync(fontMap(font.faces));
}

export function ThemeLabProvider({ children }: { children: ReactNode }) {
  const enabled = __DEV__;
  const [state, setState] = useState<LabState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [fontLoading, setFontLoading] = useState(false);

  // Restore the last session's choices.
  useEffect(() => {
    if (!enabled) return;
    AsyncStorage.getItem(STORAGE_KEY)
      .then(async (raw) => {
        if (!raw) return;
        const saved = {
          ...DEFAULT_STATE,
          ...(JSON.parse(raw) as Partial<LabState>),
        };
        const font = FONT_OPTIONS.find((f) => f.id === saved.fontId);
        if (font) await loadFontFaces(font);
        setState(saved);
      })
      .catch((error) => console.error('Theme Lab: could not restore saved state', error))
      .finally(() => setHydrated(true));
  }, [enabled]);

  useEffect(() => {
    if (!enabled || !hydrated) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch((error) =>
      console.error('Theme Lab: could not save state', error),
    );
  }, [enabled, hydrated, state]);

  const value: ThemeLab = {
    enabled,
    preset: THEME_PRESETS.find((p) => p.id === state.presetId) ?? THEME_PRESETS[0],
    overrides: state.overrides,
    font: FONT_OPTIONS.find((f) => f.id === state.fontId) ?? FONT_OPTIONS[0],
    fontLoading,
    setPreset: (presetId) => setState((s) => ({ ...s, presetId, overrides: { light: {}, dark: {} } })),
    setColor: (scheme, token, hex) =>
      setState((s) => ({
        ...s,
        overrides: {
          ...s.overrides,
          [scheme]: { ...s.overrides[scheme], [token]: hex },
        },
      })),
    setFont: async (fontId) => {
      const font = FONT_OPTIONS.find((f) => f.id === fontId);
      if (!font) throw new Error(`Theme Lab: unknown font "${fontId}"`);
      setFontLoading(true);
      try {
        await loadFontFaces(font);
        setState((s) => ({ ...s, fontId }));
      } finally {
        setFontLoading(false);
      }
    },
    reset: () => setState(DEFAULT_STATE),
  };

  return <ThemeLabContext.Provider value={value}>{children}</ThemeLabContext.Provider>;
}

export function useThemeLab(): ThemeLab {
  const lab = useContext(ThemeLabContext);
  if (!lab) throw new Error('useThemeLab must be used inside ThemeLabProvider');
  return lab;
}
