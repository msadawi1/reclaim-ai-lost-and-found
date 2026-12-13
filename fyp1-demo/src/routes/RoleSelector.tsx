// Homepage / role selector — the one screen with no Figma source (INIT.md §4).
// Plain by design. Login is bypassed entirely: each role leads straight into
// its interface (spec-general.md §4).
import { Link } from 'react-router';

const roles = [
  { to: '/claimant', label: 'Claimant', description: 'Report and recover lost items.' },
  { to: '/staff', label: 'Staff', description: 'Register found items and manage handovers.' },
  { to: '/admin', label: 'Administrator', description: 'Manage accounts and reports.' },
] as const;

export function RoleSelector() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-8 bg-background p-8">
      <h1 className="font-[Instrument_Serif] text-4xl text-foreground">Reclaim</h1>
      <div className="flex flex-col gap-4 sm:flex-row">
        {roles.map((role) => (
          <Link
            key={role.to}
            to={role.to}
            className="flex w-64 flex-col gap-1 rounded-2xl border border-border bg-card p-5 text-left transition hover:bg-muted"
          >
            <span className="text-lg font-medium text-foreground">{role.label}</span>
            <span className="text-sm text-muted-foreground">{role.description}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
