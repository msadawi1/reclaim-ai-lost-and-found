// Admin console shell — thin wrapper over the shared DesktopShell. Spec-admin.md
// framing: "separate from the staff dashboard" — its own nav, matches
// docs/design/screens/admin/*.png exactly (3 screens, no extras invented).
import type { ReactNode } from 'react';
import { ShieldOff, Trash2, UserPlus } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { DesktopShell, type DesktopShellNavItem } from '@/components/shared/DesktopShell';

const NAV: DesktopShellNavItem[] = [
  { to: '/admin/create-staff', label: 'Create Staff Account', icon: UserPlus, end: false, description: 'Issue new login' },
  { to: '/admin/users', label: 'Suspend / Ban User', icon: ShieldOff, end: false, description: 'Manage access' },
  { to: '/admin/reports', label: 'Delete Report', icon: Trash2, end: false, description: 'Remove records' },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const users = useStore((s) => s.users);
  const admin = users.find((u) => u.role === 'admin');

  return (
    <DesktopShell
      subtitle="Admin Console"
      navSectionLabel="Administration"
      nav={NAV}
      footerName={admin?.name ?? 'Administrator'}
      footerSubtitle="System Admin"
    >
      {children}
    </DesktopShell>
  );
}
