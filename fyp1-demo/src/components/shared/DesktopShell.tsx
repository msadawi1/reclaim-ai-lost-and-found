// Full-width desktop shell shared by the staff dashboard and admin console
// (spec-general.md §3 — both are desktop web, not the claimant phone frame).
// Structurally identical between the two roles (sidebar layout, nav-link
// active styling, footer avatar) — only nav items, section label, and footer
// text differ, so those are the props.
import type { ComponentType, ReactNode } from 'react';
import { Link, NavLink } from 'react-router';
import { cn } from '@/lib/utils';

export interface DesktopShellNavItem {
  to: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  end: boolean;
  /** Optional small line under the label (admin screenshots show these; staff doesn't). */
  description?: string;
  /** Live count badge — omit for no badge, 0 also hides it. */
  badgeCount?: number;
}

interface DesktopShellProps {
  subtitle: string;
  navSectionLabel?: string;
  nav: DesktopShellNavItem[];
  footerName: string;
  footerSubtitle: string;
  children: ReactNode;
}

export function DesktopShell({
  subtitle,
  navSectionLabel,
  nav,
  footerName,
  footerSubtitle,
  children,
}: DesktopShellProps) {
  return (
    <div className="flex min-h-svh w-full bg-background">
      <aside className="flex w-60 shrink-0 flex-col border-r border-border bg-card px-4 py-6">
        <Link to="/" title="Back to role selector" className="block px-2 transition hover:opacity-70">
          <span className="font-[Instrument_Serif] text-xl text-foreground">Reclaim</span>
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        </Link>

        {navSectionLabel && (
          <p className="mt-8 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {navSectionLabel}
          </p>
        )}
        <nav className={cn('flex flex-col gap-1', navSectionLabel ? 'mt-2' : 'mt-8')}>
          {nav.map(({ to, label, icon: Icon, end, description, badgeCount }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'flex items-start gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition',
                  isActive ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted',
                )
              }
            >
              <Icon className="mt-0.5 size-4 shrink-0" />
              <span className="flex-1">
                <span className="block">{label}</span>
                {description && <span className="block text-xs font-normal opacity-70">{description}</span>}
              </span>
              {!!badgeCount && (
                <span className="rounded-full bg-muted px-1.5 py-0.5 text-xs text-foreground">{badgeCount}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto flex items-center gap-2 border-t border-border px-2 pt-4">
          <span className="flex size-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
            {footerName.slice(0, 2).toUpperCase()}
          </span>
          <div>
            <p className="text-sm font-medium text-foreground">{footerName}</p>
            <p className="text-xs text-muted-foreground">{footerSubtitle}</p>
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto px-10 py-8">{children}</main>
    </div>
  );
}
