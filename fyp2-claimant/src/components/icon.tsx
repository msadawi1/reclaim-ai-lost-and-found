import { SymbolView, type AndroidSymbol, type SFSymbol, type SymbolViewProps } from 'expo-symbols';

export type IconName = { ios: SFSymbol; android: AndroidSymbol };

type IconProps = {
  name: IconName;
  size?: number;
  color: string;
  weight?: SymbolViewProps['weight'];
};

/** SF Symbols on iOS, Material Symbols on Android and web. */
export function Icon({ name, size = 22, color, weight }: IconProps) {
  return (
    <SymbolView
      name={{ ios: name.ios, android: name.android, web: name.android }}
      size={size}
      tintColor={color}
      weight={weight}
    />
  );
}

export const Icons = {
  search: { ios: 'magnifyingglass', android: 'search' },
  chevronRight: { ios: 'chevron.right', android: 'chevron_right' },
  add: { ios: 'plus', android: 'add' },
  location: { ios: 'mappin.and.ellipse', android: 'location_on' },
  clock: { ios: 'clock', android: 'schedule' },
  map: { ios: 'map', android: 'map' },
  clear: { ios: 'xmark.circle.fill', android: 'close' },
  offline: { ios: 'wifi.slash', android: 'cloud_off' },
  alert: { ios: 'exclamationmark.triangle', android: 'error' },
  check: { ios: 'checkmark', android: 'check' },
  sparkle: { ios: 'sparkles', android: 'auto_awesome' },
  bell: { ios: 'bell', android: 'notifications' },
  palette: { ios: 'paintpalette', android: 'palette' },
  collect: { ios: 'shippingbox.fill', android: 'package_2' },
} satisfies Record<string, IconName>;
