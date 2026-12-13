import { useEffect, useState } from 'react';

const TYPE_MS = 70;
const DELETE_MS = 35;
const HOLD_MS = 1400;

/**
 * Types each phrase out, holds it, deletes it, then moves to the next.
 * Returns the full first phrase, unanimated, when disabled.
 */
export function useTypewriter(phrases: readonly string[], enabled: boolean): string {
  const [text, setText] = useState('');

  useEffect(() => {
    if (!enabled || phrases.length === 0) return;

    let phrase = 0;
    let length = 0;
    let deleting = false;
    let timer: ReturnType<typeof setTimeout>;

    const tick = () => {
      const current = phrases[phrase];
      if (!deleting && length < current.length) {
        length += 1;
        timer = setTimeout(tick, TYPE_MS);
      } else if (!deleting) {
        deleting = true;
        timer = setTimeout(tick, HOLD_MS);
      } else if (length > 0) {
        length -= 1;
        timer = setTimeout(tick, DELETE_MS);
      } else {
        deleting = false;
        phrase = (phrase + 1) % phrases.length;
        timer = setTimeout(tick, TYPE_MS);
      }
      setText(current.slice(0, length));
    };

    timer = setTimeout(tick, TYPE_MS);
    return () => clearTimeout(timer);
  }, [phrases, enabled]);

  return enabled ? text : (phrases[0] ?? '');
}
