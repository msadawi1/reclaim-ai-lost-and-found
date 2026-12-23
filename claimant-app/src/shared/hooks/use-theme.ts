import { useColorScheme } from '@/shared/hooks/use-color-scheme';
import { Colors, type ThemeColors } from '@/shared/theme/theme';

export function useTheme(): ThemeColors {
  return Colors[useColorScheme() === 'dark' ? 'dark' : 'light'];
}
