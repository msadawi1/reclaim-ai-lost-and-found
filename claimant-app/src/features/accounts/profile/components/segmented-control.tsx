import NativeSegmentedControl, {
  type SegmentedControlProps,
} from '@react-native-segmented-control/segmented-control';
import type { ComponentType } from 'react';

// The package's bundled class typings predate RN 0.88's types; the runtime component is fine.
export const SegmentedControl = NativeSegmentedControl as unknown as ComponentType<SegmentedControlProps>;
