import { StyleSheet, Text, type TextProps } from 'react-native';

import { useFontStyle } from '@/shared/hooks/use-font-style';
import { useTheme } from '@/shared/hooks/use-theme';
import { type ThemeColors, Type } from '@/shared/theme/theme';

export type AppTextProps = TextProps & {
  variant?: keyof typeof Type;
  color?: keyof ThemeColors;
};

export function AppText({ variant = 'body', color = 'text', style, ...rest }: AppTextProps) {
  const theme = useTheme();
  const fontStyle = useFontStyle(StyleSheet.flatten([Type[variant], style])?.fontWeight);
  return <Text style={[Type[variant], { color: theme[color] }, style, fontStyle]} {...rest} />;
}
