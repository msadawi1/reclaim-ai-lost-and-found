import type { TextStyle } from 'react-native';

import { AppFontFaces, nearestWeight } from '@/shared/theme/fonts';

/** Font family for a weight. Each weight is its own font file, so the family carries the weight. */
export function useFontStyle(weight: TextStyle['fontWeight']): TextStyle {
  return { fontFamily: AppFontFaces[nearestWeight(weight)].family, fontWeight: 'normal' };
}
