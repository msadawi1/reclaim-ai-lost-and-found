// Simulated network latency (spec-general.md §6 — no real backend, but every
// screen that reads/submits data should still feel like it made a call).
// AI-flavoured steps (photo extraction, smart suggestions) use their own
// longer delay; this is for ordinary fetch/submit actions.
//
// This generic wrapper's deps array is inherently dynamic (callers pass their
// own), which the exhaustive-deps rule can't verify statically — disabled
// for the whole file rather than chasing the warning between lines.
/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from 'react';

export const FETCH_DELAY_MS = 1000;

/** True for `ms`, then false. Resets whenever a value in `deps` changes. */
export function useSimulatedLoad(ms: number = FETCH_DELAY_MS, deps: React.DependencyList = []): boolean {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), ms);
    return () => clearTimeout(timer);
  }, deps);
  return loading;
}
