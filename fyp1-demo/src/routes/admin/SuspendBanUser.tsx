// Suspend / ban user (spec-admin.md): admin selects any user (claimant or
// staff — never the one admin account) and confirms suspend or ban, which
// revokes access and propagates live everywhere that user's status is shown
// (spec-general.md §5). A "Reactivate" action was added on top of the spec/
// screenshot (neither shows one) so an already-suspended/banned user isn't a
// dead end in the demo.
import { useState, type ReactNode } from 'react';
import { Search, ShieldAlert, ShieldBan, ShieldCheck, ShieldOff } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { StatusBadge } from '@/components/staff/StatusBadge';
import { LoadingBlock } from '@/components/claimant/LoadingBlock';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useSimulatedLoad, FETCH_DELAY_MS } from '@/lib/useSimulatedLoad';
import { toast } from 'sonner';
import type { User, UserStatus } from '@/store/types';

function roleLabel(role: User['role']) {
  return role === 'staff' ? 'Staff officer' : 'Claimant';
}

type Action = 'suspend' | 'ban' | 'reactivate';

export function SuspendBanUser() {
  const users = useStore((s) => s.users);
  const setUserStatus = useStore((s) => s.setUserStatus);
  const loading = useSimulatedLoad();

  const manageable = users.filter((u) => u.role !== 'admin');

  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | undefined>(manageable[0]?.id);
  const [pendingAction, setPendingAction] = useState<Action | null>(null);
  const [applying, setApplying] = useState(false);

  if (loading) return <LoadingBlock label="Loading users…" />;

  const q = query.trim().toLowerCase();
  const visible = manageable.filter((u) => !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
  const selected = manageable.find((u) => u.id === selectedId);

  const handleSelect = (id: string) => {
    setSelectedId(id);
    setPendingAction(null);
  };

  const handleConfirm = () => {
    if (!selected || !pendingAction) return;
    setApplying(true);
    const nextStatus: UserStatus = pendingAction === 'reactivate' ? 'active' : pendingAction === 'ban' ? 'banned' : 'suspended';
    setTimeout(() => {
      setUserStatus(selected.id, nextStatus);
      toast.success(
        pendingAction === 'reactivate'
          ? `${selected.name}'s account reactivated.`
          : `${selected.name}'s account ${pendingAction === 'ban' ? 'banned' : 'suspended'}.`,
      );
      setApplying(false);
      setPendingAction(null);
    }, FETCH_DELAY_MS);
  };

  return (
    <div className="flex h-full gap-6">
      <div className="w-80 shrink-0">
        <h1 className="text-2xl font-semibold text-foreground">Suspend / Ban User</h1>
        <p className="mt-1 text-sm text-muted-foreground">Manage user access. Select a user from the list.</p>

        <div className="relative mt-4">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search users…" className="pl-9" />
        </div>

        <div className="mt-3 flex flex-col gap-1 overflow-y-auto">
          {visible.map((u) => (
            <button
              key={u.id}
              type="button"
              onClick={() => handleSelect(u.id)}
              className={`flex flex-col gap-1 rounded-2xl px-3 py-2.5 text-left ${
                u.id === selectedId ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{u.name}</span>
                <StatusBadge status={u.status} />
              </div>
              <span className={`text-xs ${u.id === selectedId ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>
                {u.email}
              </span>
              <Badge variant="outline" className="w-fit border-transparent bg-muted text-muted-foreground">
                {roleLabel(u.role)}
              </Badge>
            </button>
          ))}
          {visible.length === 0 && <p className="px-3 py-8 text-center text-sm text-muted-foreground">No users match.</p>}
        </div>
      </div>

      <div className="flex-1">
        {!selected ? (
          <p className="text-sm text-muted-foreground">Select a user to manage.</p>
        ) : (
          <>
            <div className="flex items-center gap-3 rounded-2xl bg-card p-4 shadow-sm">
              <span className="flex size-12 items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-foreground">
                {selected.name.slice(0, 2).toUpperCase()}
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-medium text-foreground">{selected.name}</p>
                  <StatusBadge status={selected.status} />
                  <Badge variant="outline" className="border-transparent bg-muted text-muted-foreground">
                    {roleLabel(selected.role)}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">{selected.email}</p>
              </div>
            </div>

            <p className="mt-6 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Actions</p>

            <div className="mt-2 flex flex-col gap-3">
              {selected.status === 'active' && (
                <>
                  <ActionRow
                    icon={<ShieldOff className="size-4 text-amber-600 dark:text-amber-400" />}
                    tone="amber"
                    title="Suspend account"
                    description="Blocks access temporarily — reversible"
                    onClick={() => setPendingAction('suspend')}
                  />
                  <ActionRow
                    icon={<ShieldBan className="size-4 text-destructive" />}
                    tone="destructive"
                    title="Ban account"
                    description="Permanently revokes access — requires review to reverse"
                    onClick={() => setPendingAction('ban')}
                  />
                </>
              )}
              {selected.status !== 'active' && (
                <ActionRow
                  icon={<ShieldCheck className="size-4 text-emerald-600 dark:text-emerald-400" />}
                  tone="emerald"
                  title="Reactivate account"
                  description="Restores full access"
                  onClick={() => setPendingAction('reactivate')}
                />
              )}
            </div>

            {pendingAction && (
              <div className="mt-4 flex items-start gap-3 rounded-2xl bg-muted p-4">
                <ShieldAlert className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">
                    {pendingAction === 'reactivate'
                      ? `Reactivate ${selected.name}'s account?`
                      : `${pendingAction === 'ban' ? 'Ban' : 'Suspend'} ${selected.name}'s account?`}
                  </p>
                  <div className="mt-3 flex justify-end gap-2">
                    <Button variant="outline" size="sm" className="rounded-xl" disabled={applying} onClick={() => setPendingAction(null)}>
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      variant={pendingAction === 'ban' ? 'destructive' : 'default'}
                      className="rounded-xl"
                      disabled={applying}
                      onClick={handleConfirm}
                    >
                      Confirm
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function ActionRow({
  icon,
  tone,
  title,
  description,
  onClick,
}: {
  icon: ReactNode;
  tone: 'amber' | 'destructive' | 'emerald';
  title: string;
  description: string;
  onClick: () => void;
}) {
  const toneClasses = {
    amber: 'border-amber-500/30 bg-amber-500/10',
    destructive: 'border-destructive/30 bg-destructive/10',
    emerald: 'border-emerald-500/30 bg-emerald-500/10',
  }[tone];
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition hover:opacity-90 ${toneClasses}`}
    >
      {icon}
      <div>
        <p className="text-sm font-medium text-foreground">{title}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
    </button>
  );
}
