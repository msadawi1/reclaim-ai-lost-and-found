// Fixed 390x844 phone frame for the claimant interface (spec-general.md §3;
// DESIGN-BASELINE.md §7). Claimant is intentionally not responsive — the
// presenter sizes the browser window around this frame.
import type { ReactNode } from 'react';
import { Link } from 'react-router';

export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh w-full items-center justify-center bg-background p-8">
      <div className="flex flex-col items-center gap-3">
        <Link
          to="/"
          title="Back to role selector"
          className="font-[Instrument_Serif] text-2xl text-foreground transition hover:opacity-70"
        >
          Reclaim
        </Link>
        <div
          className="relative overflow-hidden bg-card shadow-xl"
          style={{ width: 390, height: 844, borderRadius: 52 }}
        >
          {/* Dynamic island */}
          <div
            className="absolute left-1/2 top-3 z-10 -translate-x-1/2 bg-foreground"
            style={{ width: 120, height: 34, borderRadius: 17 }}
          />
          <div
            className="absolute inset-2 overflow-y-auto bg-background"
            style={{ borderRadius: 42 }}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
