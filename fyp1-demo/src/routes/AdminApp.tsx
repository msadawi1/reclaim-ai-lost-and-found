// Admin interface (spec-admin.md): create staff accounts, suspend/ban users,
// delete reports — full-width desktop console (spec-general.md §3), separate
// from the staff dashboard.
import { Navigate, Route, Routes } from 'react-router';
import { AdminShell } from '../components/admin/AdminShell';
import { CreateStaffAccount } from './admin/CreateStaffAccount';
import { SuspendBanUser } from './admin/SuspendBanUser';
import { DeleteReport } from './admin/DeleteReport';

export function AdminApp() {
  return (
    <AdminShell>
      <Routes>
        <Route index element={<Navigate to="create-staff" replace />} />
        <Route path="create-staff" element={<CreateStaffAccount />} />
        <Route path="users" element={<SuspendBanUser />} />
        <Route path="reports" element={<DeleteReport />} />
      </Routes>
    </AdminShell>
  );
}
