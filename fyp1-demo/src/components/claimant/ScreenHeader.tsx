// Shared top row for claimant sub-screens: back navigation (or the wordmark
// on the home screen) on the left, current page label on the right — matches
// the pattern in docs/design/screens/claimant */*.
import { ChevronLeft } from 'lucide-react';
import { Link } from 'react-router';

interface ScreenHeaderProps {
  title: string;
  back?: { label: string; to: string };
}

export function ScreenHeader({ title, back }: ScreenHeaderProps) {
  return (
    <div className="flex items-center justify-between px-6 pt-6 pb-2">
      {back ? (
        <Link to={back.to} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft className="size-4" />
          {back.label}
        </Link>
      ) : (
        <span className="font-[Instrument_Serif] text-lg text-foreground">Reclaim</span>
      )}
      <span className="text-sm text-muted-foreground">{title}</span>
    </div>
  );
}
