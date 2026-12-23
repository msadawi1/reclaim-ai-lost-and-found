import { View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { useTheme } from '@/shared/hooks/use-theme';

/** Hand-drawn style magnifying glass for empty search results. Decorative. */
export function NoResultsIllustration({ size = 200 }: { size?: number }) {
  const theme = useTheme();
  const ink = theme.accentText;

  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={size} height={size} viewBox="0 0 200 200">
        <Circle cx={100} cy={100} r={90} fill={theme.accentSoft} />

        {/* Offset tint behind the lens gives the drawn, slightly misregistered look. */}
        <Circle cx={121} cy={83} r={40} fill={ink} opacity={0.32} />

        {/* Handle: a thick ink stroke with a lighter core reads as an outlined capsule. */}
        <Line x1={82} y1={104} x2={50} y2={150} stroke={ink} strokeWidth={24} strokeLinecap="round" />
        <Line x1={80} y1={108} x2={52} y2={148} stroke={theme.surface} strokeWidth={11} strokeLinecap="round" />

        {/* Lens with a hand-drawn inner glint. */}
        <Circle cx={108} cy={72} r={40} fill={theme.surface} stroke={ink} strokeWidth={9} />
        <Path d="M 86 68 A 23 23 0 0 1 104 50" fill="none" stroke={ink} strokeWidth={6} strokeLinecap="round" />

        {/* Sparkles. */}
        <Line x1={46} y1={78} x2={58} y2={78} stroke={ink} strokeWidth={4} strokeLinecap="round" />
        <Line x1={52} y1={72} x2={52} y2={84} stroke={ink} strokeWidth={4} strokeLinecap="round" />
        <Line x1={134} y1={146} x2={148} y2={146} stroke={ink} strokeWidth={4} strokeLinecap="round" />
        <Line x1={141} y1={139} x2={141} y2={153} stroke={ink} strokeWidth={4} strokeLinecap="round" />
      </Svg>
    </View>
  );
}
