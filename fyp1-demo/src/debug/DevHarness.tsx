// TEMPORARY — proves the spec-general.md §5 live cross-role propagation
// acceptance tests before any real screens exist. Delete this file (and its
// /__debug route in App.tsx) once the claimant/staff/admin screens land.
import type { ReactNode } from 'react';
import { useStore } from '../store/useStore';

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex-1 rounded-2xl border border-border bg-card p-4">
      <h2 className="mb-3 text-foreground">{title}</h2>
      {children}
    </div>
  );
}

function ClaimantPanel() {
  const foundItems = useStore((s) => s.foundItems);
  const lostReports = useStore((s) => s.lostReports);
  const currentClaimantId = useStore((s) => s.currentClaimantId);
  const addLostItemReport = useStore((s) => s.addLostItemReport);

  const myReports = lostReports.filter((r) => r.claimantId === currentClaimantId);

  return (
    <Panel title="Claimant">
      <button
        className="mb-3 rounded-xl bg-primary px-3 py-2 text-sm text-primary-foreground"
        onClick={() =>
          addLostItemReport({
            itemType: 'Umbrella',
            colour: 'Blue',
            brand: 'No brand',
            location: 'Bus Stop 3',
            time: new Date().toISOString(),
            distinctiveDetails: 'Bent tip, test report from dev harness.',
          })
        }
      >
        Submit test lost-item report
      </button>
      <p className="text-xs text-muted-foreground">My reports ({myReports.length}):</p>
      <ul className="mb-3 list-disc pl-4 text-sm text-foreground">
        {myReports.map((r) => (
          <li key={r.id}>
            {r.itemType} — {r.status}
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">
        Browsable found items ({foundItems.length}) — disclosure rule: type + location only:
      </p>
      <ul className="list-disc pl-4 text-sm text-foreground">
        {foundItems.map((f) => (
          <li key={f.id}>
            {f.itemType} — {f.location}
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function StaffPanel() {
  const foundItems = useStore((s) => s.foundItems);
  const lostReports = useStore((s) => s.lostReports);
  const addFoundItemRecord = useStore((s) => s.addFoundItemRecord);

  return (
    <Panel title="Staff">
      <button
        className="mb-3 rounded-xl bg-primary px-3 py-2 text-sm text-primary-foreground"
        onClick={() =>
          addFoundItemRecord('user-staff-1', {
            itemType: 'Notebook',
            colour: 'Red',
            brand: 'Moleskine',
            location: 'Lecture Hall 5',
            time: new Date().toISOString(),
            distinctiveDetails: 'Test found item from dev harness.',
            photo: '/seed-photos/dev-harness-notebook.jpg',
          })
        }
      >
        Register test found-item record
      </button>
      <p className="text-xs text-muted-foreground">All lost-item reports ({lostReports.length}):</p>
      <ul className="mb-3 list-disc pl-4 text-sm text-foreground">
        {lostReports.map((r) => (
          <li key={r.id}>
            {r.itemType} — {r.status}
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">All found-item records ({foundItems.length}):</p>
      <ul className="list-disc pl-4 text-sm text-foreground">
        {foundItems.map((f) => (
          <li key={f.id}>
            {f.itemType} — {f.status}
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function AdminPanel() {
  const users = useStore((s) => s.users);
  const setUserStatus = useStore((s) => s.setUserStatus);

  return (
    <Panel title="Admin">
      <p className="text-xs text-muted-foreground">Users ({users.length}):</p>
      <ul className="list-disc pl-4 text-sm text-foreground">
        {users.map((u) => (
          <li key={u.id} className="flex items-center gap-2">
            <span>
              {u.name} ({u.role}) — {u.status}
            </span>
            {u.role === 'claimant' && u.status === 'active' && (
              <button
                className="rounded-lg border border-border px-2 py-0.5 text-xs"
                onClick={() => setUserStatus(u.id, 'suspended')}
              >
                Suspend
              </button>
            )}
            {u.status === 'suspended' && (
              <button
                className="rounded-lg border border-border px-2 py-0.5 text-xs"
                onClick={() => setUserStatus(u.id, 'active')}
              >
                Reactivate
              </button>
            )}
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export function DevHarness() {
  return (
    <div className="min-h-svh bg-background p-6">
      <h1 className="mb-1 font-[Instrument_Serif] text-2xl text-foreground">Dev Harness — spec-general.md §5</h1>
      <p className="mb-4 text-sm text-muted-foreground">
        Temporary. Proves live cross-role propagation with no refresh. Delete once real screens exist.
      </p>
      <div className="flex flex-col gap-4 lg:flex-row">
        <ClaimantPanel />
        <StaffPanel />
        <AdminPanel />
      </div>
    </div>
  );
}
