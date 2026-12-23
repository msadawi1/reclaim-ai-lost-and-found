import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { useTheme } from '@/shared/hooks/use-theme';
import { applyAppearance, loadAppearancePreference } from '@/shared/lib/appearance';
import { AppFontFaces, fontMap } from '@/shared/theme/fonts';

const queryClient = new QueryClient();

// Keep the splash up until the app font is ready, so text never flashes in the system font.
SplashScreen.preventAutoHideAsync().catch((error) => console.error('Could not hold splash screen', error));

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fontMap(AppFontFaces));

  // Re-apply the saved Light/Dark choice on launch.
  useEffect(() => {
    loadAppearancePreference()
      .then(applyAppearance)
      .catch((error) => console.error('Could not load appearance preference', error));
  }, []);

  useEffect(() => {
    if (fontError) console.error('Could not load app font', fontError);
    if (fontsLoaded || fontError)
      SplashScreen.hideAsync().catch((error) => console.error('Could not hide splash', error));
  }, [fontsLoaded, fontError]);

  // On a font error, render anyway in the system font rather than block the app.
  if (!fontsLoaded && !fontError) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <NavigationTheme>
          <Stack>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="inbox" options={{ title: 'Inbox' }} />
            <Stack.Screen name="found-guide" options={{ title: 'Found something' }} />
            <Stack.Screen name="reports/index" options={{ title: 'Past reports' }} />
            <Stack.Screen name="reports/[id]" options={{ title: 'Report' }} />
            {/* DEV TOOL: half-height sheet so the screen behind updates live. */}
            <Stack.Screen
              name="live-settings"
              options={{
                title: 'Live settings',
                presentation: 'formSheet',
                sheetAllowedDetents: [0.5, 0.92],
                sheetGrabberVisible: true,
                headerShown: false,
              }}
            />
          </Stack>
        </NavigationTheme>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}

/** Stack headers and screen backgrounds follow the app palette. */
function NavigationTheme({ children }: { children: ReactNode }) {
  const scheme = useColorScheme();
  const theme = useTheme();
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const value = {
    ...base,
    colors: {
      ...base.colors,
      primary: theme.accentText,
      background: theme.background,
      card: theme.surface,
      text: theme.text,
      border: theme.border,
    },
  };
  return <ThemeProvider value={value}>{children}</ThemeProvider>;
}
