import { Colors, type ThemeColors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useThemeLab } from '@/theme-lab/theme-lab-provider';

export function useTheme(): ThemeColors {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const lab = useThemeLab();
  if (!lab.enabled) return Colors[scheme];
  // DEV: Theme Lab layers a preset and hand-picked colours over the shipped theme.
  return { ...Colors[scheme], ...lab.preset[scheme], ...lab.overrides[scheme] };
}
