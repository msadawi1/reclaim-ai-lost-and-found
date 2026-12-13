import AsyncStorage from '@react-native-async-storage/async-storage';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Appearance } from 'react-native';

export type AppearancePreference = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'appearance-preference';
const QUERY_KEY = ['appearance-preference'];

/** Overrides the app's colour scheme; 'system' hands control back to the OS setting. */
export function applyAppearance(preference: AppearancePreference) {
  Appearance.setColorScheme(preference === 'system' ? 'unspecified' : preference);
}

export async function loadAppearancePreference(): Promise<AppearancePreference> {
  const stored = await AsyncStorage.getItem(STORAGE_KEY);
  return stored === 'light' || stored === 'dark' ? stored : 'system';
}

export function useAppearancePreference() {
  const queryClient = useQueryClient();
  const { data } = useQuery({ queryKey: QUERY_KEY, queryFn: loadAppearancePreference, staleTime: Infinity });

  const setPreference = async (preference: AppearancePreference) => {
    applyAppearance(preference);
    queryClient.setQueryData(QUERY_KEY, preference);
    await AsyncStorage.setItem(STORAGE_KEY, preference);
  };

  return { preference: data ?? 'system', setPreference };
}
