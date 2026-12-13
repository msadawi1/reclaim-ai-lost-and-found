// Global presenter-mode switch, mounted once outside the routes so it is
// available on claimant, staff, and admin interfaces alike (see
// DebugReveal.tsx for the reveal mechanism this drives).
import { Eye, EyeOff } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { cn } from '@/lib/utils';

export function PresenterToggle() {
  const presenterMode = useStore((s) => s.presenterMode);
  const togglePresenterMode = useStore((s) => s.togglePresenterMode);

  return (
    <button
      type="button"
      onClick={togglePresenterMode}
      className={cn(
        'fixed bottom-4 right-4 z-50 flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-medium shadow-lg transition',
        presenterMode
          ? 'border-amber-500 bg-amber-500 text-white'
          : 'border-border bg-card text-muted-foreground hover:bg-muted',
      )}
    >
      {presenterMode ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
      Presenter view: {presenterMode ? 'on' : 'off'}
    </button>
  );
}
