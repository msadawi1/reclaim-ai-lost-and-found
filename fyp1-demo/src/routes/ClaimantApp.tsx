// Claimant interface (spec-claimant.md): report a lost item, browse found
// items, review ranked matches, verify ownership, and track report status —
// all inside the fixed phone frame, acting as the one seeded claimant.
import { Route, Routes } from 'react-router';
import { PhoneFrame } from '../components/PhoneFrame';
import { ClaimantHome } from './claimant/ClaimantHome';
import { ReportFlow } from './claimant/ReportFlow';
import { BrowseFound } from './claimant/BrowseFound';
import { BrowseItemAction } from './claimant/BrowseItemAction';
import { ReportDetails } from './claimant/ReportDetails';
import { RankedMatches } from './claimant/RankedMatches';
import { Verification } from './claimant/Verification';

export function ClaimantApp() {
  return (
    <PhoneFrame>
      <Routes>
        <Route index element={<ClaimantHome />} />
        <Route path="report" element={<ReportFlow />} />
        <Route path="browse" element={<BrowseFound />} />
        <Route path="browse/:foundItemId" element={<BrowseItemAction />} />
        <Route path="reports/:id" element={<ReportDetails />} />
        <Route path="reports/:id/matches" element={<RankedMatches />} />
        <Route path="verify/:lostReportId/:foundItemId" element={<Verification />} />
      </Routes>
    </PhoneFrame>
  );
}
