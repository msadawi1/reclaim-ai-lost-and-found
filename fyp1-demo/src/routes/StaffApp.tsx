// Staff interface (spec-staff.md): register found items, review ranked
// matches with direct release, and run the handover queue — full-width
// desktop dashboard (spec-general.md §3), not the claimant phone frame.
import { Route, Routes } from 'react-router';
import { StaffShell } from '../components/staff/StaffShell';
import { StaffDashboard } from './staff/StaffDashboard';
import { FoundItemsList } from './staff/FoundItemsList';
import { RegisterFoundItem } from './staff/RegisterFoundItem';
import { LostReportsList } from './staff/LostReportsList';
import { CaseReview } from './staff/CaseReview';
import { HandoverQueue } from './staff/HandoverQueue';

export function StaffApp() {
  return (
    <StaffShell>
      <Routes>
        <Route index element={<StaffDashboard />} />
        <Route path="found-items" element={<FoundItemsList />} />
        <Route path="found-items/new" element={<RegisterFoundItem />} />
        <Route path="lost-reports" element={<LostReportsList />} />
        <Route path="case-review" element={<CaseReview />} />
        <Route path="case-review/:foundItemId" element={<CaseReview />} />
        <Route path="handover-queue" element={<HandoverQueue />} />
        <Route path="handover-queue/:caseId" element={<HandoverQueue />} />
      </Routes>
    </StaffShell>
  );
}
