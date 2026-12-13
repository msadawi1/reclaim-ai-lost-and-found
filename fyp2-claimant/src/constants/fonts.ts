import { Outfit_400Regular } from '@expo-google-fonts/outfit/400Regular';
import { Outfit_500Medium } from '@expo-google-fonts/outfit/500Medium';
import { Outfit_600SemiBold } from '@expo-google-fonts/outfit/600SemiBold';
import { Outfit_700Bold } from '@expo-google-fonts/outfit/700Bold';
import { Outfit_800ExtraBold } from '@expo-google-fonts/outfit/800ExtraBold';

export type FontWeightKey = 400 | 500 | 600 | 700 | 800;

export type FontFace = { family: string; source: number };

/** Each weight is its own font file, so the family name carries the weight. */
export type FontFaces = Record<FontWeightKey, FontFace>;

/** The app's typeface (Outfit), one face per weight. */
export const AppFontFaces: FontFaces = {
  400: { family: 'Outfit_400Regular', source: Outfit_400Regular },
  500: { family: 'Outfit_500Medium', source: Outfit_500Medium },
  600: { family: 'Outfit_600SemiBold', source: Outfit_600SemiBold },
  700: { family: 'Outfit_700Bold', source: Outfit_700Bold },
  800: { family: 'Outfit_800ExtraBold', source: Outfit_800ExtraBold },
};

/** Map for expo-font's loader: family name to font file. */
export function fontMap(faces: FontFaces): Record<string, number> {
  return Object.fromEntries(Object.values(faces).map((face) => [face.family, face.source]));
}

const WEIGHTS: FontWeightKey[] = [400, 500, 600, 700, 800];

/** Maps any style fontWeight to the nearest loaded face. */
export function nearestWeight(weight: string | number | undefined): FontWeightKey {
  const numeric = weight === 'bold' ? 700 : Number(weight) || 400;
  return WEIGHTS.reduce(
    (best, w) => (Math.abs(w - numeric) < Math.abs(best - numeric) ? w : best),
    400 as FontWeightKey,
  );
}
