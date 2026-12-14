import { colord } from 'colord';

/** The colour at the given opacity, e.g. a translucent control in the band's label colour. */
export function withAlpha(colour: string, alpha: number) {
  return colord(colour).alpha(alpha).toRgbString();
}
