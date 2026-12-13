/* DEV TOOL: font candidates for the Theme Lab. Each weight is loaded separately so bold text uses a real bold face. */
import { AppFontFaces, type FontFaces } from '@/constants/fonts';
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { Inter_800ExtraBold } from '@expo-google-fonts/inter/800ExtraBold';
import { Manrope_400Regular } from '@expo-google-fonts/manrope/400Regular';
import { Manrope_500Medium } from '@expo-google-fonts/manrope/500Medium';
import { Manrope_600SemiBold } from '@expo-google-fonts/manrope/600SemiBold';
import { Manrope_700Bold } from '@expo-google-fonts/manrope/700Bold';
import { Manrope_800ExtraBold } from '@expo-google-fonts/manrope/800ExtraBold';
import { DMSans_400Regular } from '@expo-google-fonts/dm-sans/400Regular';
import { DMSans_500Medium } from '@expo-google-fonts/dm-sans/500Medium';
import { DMSans_600SemiBold } from '@expo-google-fonts/dm-sans/600SemiBold';
import { DMSans_700Bold } from '@expo-google-fonts/dm-sans/700Bold';
import { DMSans_800ExtraBold } from '@expo-google-fonts/dm-sans/800ExtraBold';
import { PlusJakartaSans_400Regular } from '@expo-google-fonts/plus-jakarta-sans/400Regular';
import { PlusJakartaSans_500Medium } from '@expo-google-fonts/plus-jakarta-sans/500Medium';
import { PlusJakartaSans_600SemiBold } from '@expo-google-fonts/plus-jakarta-sans/600SemiBold';
import { PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans/700Bold';
import { PlusJakartaSans_800ExtraBold } from '@expo-google-fonts/plus-jakarta-sans/800ExtraBold';
import { Nunito_400Regular } from '@expo-google-fonts/nunito/400Regular';
import { Nunito_500Medium } from '@expo-google-fonts/nunito/500Medium';
import { Nunito_600SemiBold } from '@expo-google-fonts/nunito/600SemiBold';
import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';
import { Nunito_800ExtraBold } from '@expo-google-fonts/nunito/800ExtraBold';
import { Lexend_400Regular } from '@expo-google-fonts/lexend/400Regular';
import { Lexend_500Medium } from '@expo-google-fonts/lexend/500Medium';
import { Lexend_600SemiBold } from '@expo-google-fonts/lexend/600SemiBold';
import { Lexend_700Bold } from '@expo-google-fonts/lexend/700Bold';
import { Lexend_800ExtraBold } from '@expo-google-fonts/lexend/800ExtraBold';

export type FontOption = {
  id: string;
  name: string;
  /** Undefined means the platform system font (San Francisco / Roboto). */
  faces?: FontFaces;
};

export const FONT_OPTIONS: FontOption[] = [
  { id: 'system', name: 'System' },
  {
    id: 'inter',
    name: 'Inter',
    faces: {
      400: { family: 'Inter_400Regular', source: Inter_400Regular },
      500: { family: 'Inter_500Medium', source: Inter_500Medium },
      600: { family: 'Inter_600SemiBold', source: Inter_600SemiBold },
      700: { family: 'Inter_700Bold', source: Inter_700Bold },
      800: { family: 'Inter_800ExtraBold', source: Inter_800ExtraBold },
    },
  },
  {
    id: 'manrope',
    name: 'Manrope',
    faces: {
      400: { family: 'Manrope_400Regular', source: Manrope_400Regular },
      500: { family: 'Manrope_500Medium', source: Manrope_500Medium },
      600: { family: 'Manrope_600SemiBold', source: Manrope_600SemiBold },
      700: { family: 'Manrope_700Bold', source: Manrope_700Bold },
      800: { family: 'Manrope_800ExtraBold', source: Manrope_800ExtraBold },
    },
  },
  {
    id: 'dm-sans',
    name: 'DM Sans',
    faces: {
      400: { family: 'DMSans_400Regular', source: DMSans_400Regular },
      500: { family: 'DMSans_500Medium', source: DMSans_500Medium },
      600: { family: 'DMSans_600SemiBold', source: DMSans_600SemiBold },
      700: { family: 'DMSans_700Bold', source: DMSans_700Bold },
      800: { family: 'DMSans_800ExtraBold', source: DMSans_800ExtraBold },
    },
  },
  {
    id: 'plus-jakarta-sans',
    name: 'Plus Jakarta Sans',
    faces: {
      400: {
        family: 'PlusJakartaSans_400Regular',
        source: PlusJakartaSans_400Regular,
      },
      500: {
        family: 'PlusJakartaSans_500Medium',
        source: PlusJakartaSans_500Medium,
      },
      600: {
        family: 'PlusJakartaSans_600SemiBold',
        source: PlusJakartaSans_600SemiBold,
      },
      700: {
        family: 'PlusJakartaSans_700Bold',
        source: PlusJakartaSans_700Bold,
      },
      800: {
        family: 'PlusJakartaSans_800ExtraBold',
        source: PlusJakartaSans_800ExtraBold,
      },
    },
  },
  {
    id: 'nunito',
    name: 'Nunito',
    faces: {
      400: { family: 'Nunito_400Regular', source: Nunito_400Regular },
      500: { family: 'Nunito_500Medium', source: Nunito_500Medium },
      600: { family: 'Nunito_600SemiBold', source: Nunito_600SemiBold },
      700: { family: 'Nunito_700Bold', source: Nunito_700Bold },
      800: { family: 'Nunito_800ExtraBold', source: Nunito_800ExtraBold },
    },
  },
  { id: 'outfit', name: 'Outfit', faces: AppFontFaces },
  {
    id: 'lexend',
    name: 'Lexend',
    faces: {
      400: { family: 'Lexend_400Regular', source: Lexend_400Regular },
      500: { family: 'Lexend_500Medium', source: Lexend_500Medium },
      600: { family: 'Lexend_600SemiBold', source: Lexend_600SemiBold },
      700: { family: 'Lexend_700Bold', source: Lexend_700Bold },
      800: { family: 'Lexend_800ExtraBold', source: Lexend_800ExtraBold },
    },
  },
];
