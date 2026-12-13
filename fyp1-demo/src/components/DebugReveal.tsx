// General presenter-reveal guideline: wherever a screen deliberately hides
// information for the demo (spec-general.md §11 disclosure rule, or a
// scripted expected answer), wrap the real hidden value in <DebugReveal>
// instead of guessing what it would look like. Renders nothing when
// presenter mode is off, so the real claimant-facing gating is untouched.
import type { ReactNode } from 'react';
import { useStore } from '@/store/useStore';

export function DebugReveal({ label, children }: { label: string; children: ReactNode }) {
  const presenterMode = useStore((s) => s.presenterMode);
  if (!presenterMode) return null;

  return (
    <div className="rounded-lg border border-dashed border-amber-500/60 bg-amber-500/10 p-2 text-xs">
      <div className="mb-1 font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
        Debug — {label}
      </div>
      <div className="text-foreground">{children}</div>
    </div>
  );
}
