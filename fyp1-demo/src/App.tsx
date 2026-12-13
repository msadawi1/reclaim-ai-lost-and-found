import { Route, Routes } from 'react-router';
import { Toaster } from 'sonner';
import { RoleSelector } from './routes/RoleSelector';
import { ClaimantApp } from './routes/ClaimantApp';
import { StaffApp } from './routes/StaffApp';
import { AdminApp } from './routes/AdminApp';
import { DevHarness } from './debug/DevHarness';
import { PresenterToggle } from './components/PresenterToggle';

export function App() {
  return (
    <>
      <Toaster />
      {/* Role-agnostic presenter reveal switch — see components/DebugReveal.tsx */}
      <PresenterToggle />
      <Routes>
        <Route path="/" element={<RoleSelector />} />
        <Route path="/claimant/*" element={<ClaimantApp />} />
        <Route path="/staff/*" element={<StaffApp />} />
        <Route path="/admin/*" element={<AdminApp />} />
        {/* Temporary — see src/debug/DevHarness.tsx */}
        <Route path="/__debug" element={<DevHarness />} />
      </Routes>
    </>
  );
}
