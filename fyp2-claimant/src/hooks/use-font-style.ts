import type { TextStyle } from 'react-native';

import { AppFontFaces, nearestWeight } from '@/constants/fonts';
import { useThemeLab } from '@/theme-lab/theme-lab-provider';

/** Font family for a weight: the app typeface, or the Theme Lab's pick in dev (undefined = system font). */
export function useFontStyle(weight: TextStyle['fontWeight']): TextStyle | undefined {
  const lab = useThemeLab();
  const faces = lab.enabled ? lab.font.faces : AppFontFaces;
  if (!faces) return undefined;
  // Each weight is its own font file, so the family carries the weight.
  return { fontFamily: faces[nearestWeight(weight)].family, fontWeight: 'normal' };
}
