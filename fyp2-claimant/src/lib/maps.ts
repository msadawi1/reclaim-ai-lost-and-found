import { Linking } from 'react-native';

/** Opens Google Maps (app if installed, otherwise the browser) on a search query. */
export async function openInGoogleMaps(query: string) {
  const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  await Linking.openURL(url);
}
