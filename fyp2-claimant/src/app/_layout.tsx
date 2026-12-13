import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { applyAppearance, loadAppearancePreference } from '@/lib/appearance';

const queryClient = new QueryClient();

export default function RootLayout() {
  const colorScheme = useColorScheme();

  // Re-apply the saved Light/Dark choice on launch.
  useEffect(() => {
    loadAppearancePreference()
      .then(applyAppearance)
      .catch((error) => console.error('Could not load appearance preference', error));
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="reports/index" options={{ title: 'Past reports' }} />
          <Stack.Screen name="reports/[id]" options={{ title: 'Report' }} />
        </Stack>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
