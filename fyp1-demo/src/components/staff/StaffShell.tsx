// Staff dashboard shell — thin wrapper over the shared DesktopShell with
// staff's nav config and live count badges (spec-general.md §3, matches
// docs/design/screens/staff */*).
import type { ReactNode } from 'react';
import { ClipboardList, Eye, Inbox, LayoutGrid, PackageSearch } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { DesktopShell, type DesktopShellNavItem } from '@/components/shared/DesktopShell';

export function StaffShell({ children }: { children: ReactNode }) {
  const foundItems = useStore((s) => s.foundItems);
  const lostReports = useStore((s) => s.lostReports);
  const recoveryCases = useStore((s) => s.recoveryCases);
  const users = useStore((s) => s.users);

  const officer = users.find((u) => u.role === 'staff');
  const queueSize = recoveryCases.filter((c) => c.state === 'awaiting-decision').length;

  const nav: DesktopShellNavItem[] = [
    { to: '/staff', label: 'Dashboard', icon: LayoutGrid, end: true },
    { to: '/staff/found-items', label: 'Found Items', icon: PackageSearch, end: false, badgeCount: foundItems.length },
    { to: '/staff/lost-reports', label: 'Lost Reports', icon: ClipboardList, end: false, badgeCount: lostReports.length },
    { to: '/staff/case-review', label: 'Case Review', icon: Eye, end: false },
    { to: '/staff/handover-queue', label: 'Handover Queue', icon: Inbox, end: false, badgeCount: queueSize },
  ];

  return (
    <DesktopShell
      subtitle="Staff Dashboard"
      nav={nav}
      footerName={officer?.name ?? 'Staff'}
      footerSubtitle="Security Staff"
    >
      {children}
    </DesktopShell>
  );
}
