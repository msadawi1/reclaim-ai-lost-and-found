// Create staff account (spec-admin.md): staff officers cannot self-register —
// accounts exist only via this admin action. Never creates another admin
// (spec: "exactly one administrator account; no further admin accounts can be
// created") — Role is shown fixed, not a real selector, since the store's
// createStaffAccount always hardcodes role: 'staff'.
import { useEffect, useState } from 'react';
import { Check, Loader2, UserPlus } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FETCH_DELAY_MS } from '@/lib/useSimulatedLoad';

type Step = 'form' | 'submitting' | 'confirm';

function fakeTempPassword() {
  return `Reclaim-${crypto.randomUUID().slice(0, 8)}`;
}

export function CreateStaffAccount() {
  const createStaffAccount = useStore((s) => s.createStaffAccount);

  const [step, setStep] = useState<Step>('form');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [created, setCreated] = useState<{ name: string; email: string; tempPassword: string } | null>(null);

  const canSubmit = name.trim() && email.trim();

  useEffect(() => {
    if (step !== 'submitting') return;
    const timer = setTimeout(() => {
      const staff = createStaffAccount({ name: name.trim(), email: email.trim() });
      setCreated({ name: staff.name, email: staff.email, tempPassword: fakeTempPassword() });
      setStep('confirm');
    }, FETCH_DELAY_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const reset = () => {
    setName('');
    setEmail('');
    setCreated(null);
    setStep('form');
  };

  if (step === 'confirm' && created) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
        <div className="flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Check className="size-7" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-foreground">Staff account created</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {created.name} can now sign in as a staff officer.
          </p>
        </div>
        <div className="w-full max-w-sm rounded-2xl bg-card p-4 text-left shadow-sm">
          <p className="text-xs text-muted-foreground">Login email</p>
          <p className="text-sm font-medium text-foreground">{created.email}</p>
          <p className="mt-3 text-xs text-muted-foreground">Temporary password</p>
          <p className="text-sm font-medium text-foreground">{created.tempPassword}</p>
        </div>
        <Button className="rounded-2xl" onClick={reset}>
          Create another account
        </Button>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold text-foreground">Create Staff Account</h1>
      <p className="mt-1 text-sm text-muted-foreground">Issue a new login to a staff member.</p>

      <div className="mt-6 max-w-sm rounded-2xl bg-card p-5 shadow-sm">
        <Label className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Full name *
        </Label>
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Jamie Lim" />

        <Label className="mt-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Email address *
        </Label>
        <Input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@mmu.edu.my"
        />

        <Label className="mt-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Role *
        </Label>
        <div className="flex h-9 w-full items-center rounded-md border border-input bg-muted px-3 text-sm text-muted-foreground">
          Security Staff
        </div>

        <Button
          className="mt-4 w-full rounded-2xl"
          disabled={!canSubmit || step === 'submitting'}
          onClick={() => setStep('submitting')}
        >
          {step === 'submitting' ? <Loader2 className="size-4 animate-spin" /> : <UserPlus className="size-4" />}
          Create account
        </Button>
      </div>
    </div>
  );
}
