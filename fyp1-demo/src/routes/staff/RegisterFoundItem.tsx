// Found-item registration (spec-staff.md): photo is MANDATORY — the key
// difference from the claimant flow. Photo + fields on one screen, then
// review-before-submit, matching docs/design/screens/staff registration/*.
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { ArrowRight, Check, Loader2, Upload } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { ItemThumb } from '@/components/shared/ItemThumb';
import { COLOURS, ITEM_TYPES, LOCATIONS, SCRIPTED_PHOTO_EXTRACTION } from '@/lib/itemMeta';
import { FETCH_DELAY_MS } from '@/lib/useSimulatedLoad';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// AI-flavoured latency (spec-general.md §6) — matches ReportFlow.tsx's convention.
const FAKE_AI_DELAY_MS = 2000;

type Step = 'form' | 'review' | 'submitting' | 'confirm';

interface FormState {
  itemType: string;
  colour: string;
  brand: string;
  location: string;
  time: string; // yyyy-mm-dd
  distinctiveDetails: string;
}

const EMPTY_FORM: FormState = { itemType: '', colour: '', brand: '', location: '', time: '', distinctiveDetails: '' };

function todayLocal() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

export function RegisterFoundItem() {
  const navigate = useNavigate();
  const addFoundItemRecord = useStore((s) => s.addFoundItemRecord);
  const users = useStore((s) => s.users);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const officer = users.find((u) => u.role === 'staff');

  const [step, setStep] = useState<Step>('form');
  const [photo, setPhoto] = useState<string | undefined>();
  const [extracting, setExtracting] = useState(false);
  const [photoError, setPhotoError] = useState(false);
  const [form, setForm] = useState<FormState>({ ...EMPTY_FORM, time: todayLocal() });
  const [foundItemId, setFoundItemId] = useState<string | null>(null);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handlePhotoChosen = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      setPhoto(reader.result as string);
      setPhotoError(false);
      setExtracting(true);
    };
    reader.readAsDataURL(file);
  };

  // Simulated vision-extraction latency (spec-general.md §6) — same canned
  // template regardless of photo content, every field stays editable.
  useEffect(() => {
    if (!extracting) return;
    const timer = setTimeout(() => {
      setForm((f) => ({ ...f, ...SCRIPTED_PHOTO_EXTRACTION }));
      setExtracting(false);
    }, FAKE_AI_DELAY_MS);
    return () => clearTimeout(timer);
  }, [extracting]);

  const handleContinue = () => {
    if (!photo) {
      setPhotoError(true);
      return;
    }
    setStep('review');
  };

  const handleSubmit = () => setStep('submitting');

  // Simulated "submitting record" latency (spec-general.md §6).
  useEffect(() => {
    if (step !== 'submitting' || !photo || !officer) return;
    const timer = setTimeout(() => {
      const record = addFoundItemRecord(officer.id, {
        itemType: form.itemType,
        colour: form.colour,
        brand: form.brand,
        location: form.location,
        time: new Date(form.time).toISOString(),
        distinctiveDetails: form.distinctiveDetails,
        photo,
      });
      setFoundItemId(record.id);
      setStep('confirm');
    }, FETCH_DELAY_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const canContinue = form.itemType && form.location && form.time;

  if (step === 'submitting') {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-24 text-center">
        <div className="flex size-14 items-center justify-center rounded-full bg-muted">
          <Loader2 className="size-5 animate-spin text-muted-foreground" />
        </div>
        <p className="text-sm text-muted-foreground">Submitting record and running background matching…</p>
      </div>
    );
  }

  if (step === 'confirm') {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
        <div className="flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Check className="size-7" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-foreground">Found item registered</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            It's now visible to claimants browsing found items, and matching has run in the background.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="rounded-2xl" onClick={() => navigate('/staff/found-items')}>
            Back to found items
          </Button>
          {foundItemId && (
            <Button className="rounded-2xl" onClick={() => navigate(`/staff/case-review/${foundItemId}`)}>
              View ranked matches
            </Button>
          )}
        </div>
      </div>
    );
  }

  if (step === 'review') {
    const rows: [string, string][] = [
      ['Item type', form.itemType],
      ['Colour', form.colour || '—'],
      ['Brand or model', form.brand || '—'],
      ['Distinctive details', form.distinctiveDetails || '—'],
      ['Location found', form.location],
      ['Date found', new Date(form.time).toLocaleDateString()],
    ];
    return (
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Review & Submit</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Check every field — once submitted this item enters the matching queue.
        </p>

        <div className="mt-6 flex gap-6">
          <div className="w-56 shrink-0">
            <div className="aspect-square w-full overflow-hidden rounded-2xl">
              <ItemThumb itemType={form.itemType} unlockedPhoto={photo} />
            </div>
            <Button variant="outline" className="mt-3 w-full rounded-2xl" onClick={() => setStep('form')}>
              ← Edit form
            </Button>
          </div>

          <div className="flex-1 divide-y divide-border rounded-2xl bg-card shadow-sm">
            {rows.map(([label, value]) => (
              <div key={label} className="flex items-center justify-between px-4 py-3">
                <span className="text-xs text-muted-foreground">{label}</span>
                <span className="text-sm text-foreground">{value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
          <p className="text-xs text-muted-foreground">Submitted items are immediately visible to claimants browsing found items.</p>
          <Button className="rounded-2xl" onClick={handleSubmit}>
            <Check className="size-4" />
            Submit item
          </Button>
        </div>
      </div>
    );
  }

  // step === 'form'
  return (
    <div>
      <h1 className="text-2xl font-semibold text-foreground">Register Found Item</h1>
      <p className="mt-1 text-sm text-muted-foreground">Upload a photo first — we'll extract item details automatically.</p>

      <div className="mt-6 flex gap-6">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handlePhotoChosen(file);
          }}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex h-72 w-72 shrink-0 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border text-center"
        >
          {extracting ? (
            <>
              <Loader2 className="size-6 animate-spin text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Reading photo…</span>
            </>
          ) : photo ? (
            <ItemThumb itemType={form.itemType || 'item'} unlockedPhoto={photo} className="rounded-2xl" />
          ) : (
            <>
              <span className="flex size-12 items-center justify-center rounded-2xl bg-muted">
                <Upload className="size-5" />
              </span>
              <span className="text-sm font-medium text-foreground">Drag a photo here, or click to browse</span>
              <span className="text-xs text-muted-foreground">JPEG, PNG, HEIC — up to 10MB</span>
            </>
          )}
        </button>

        <div className="flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Item details</p>

          <div className="mt-2 grid grid-cols-2 gap-3">
            <div>
              <Label className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-foreground">
                Item type *
              </Label>
              <Select value={form.itemType} onValueChange={(v) => set('itemType', v)}>
                <SelectTrigger className="w-full bg-input-background">
                  <SelectValue placeholder="Select type…" />
                </SelectTrigger>
                <SelectContent>
                  {ITEM_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-foreground">
                Colour
              </Label>
              <Select value={form.colour} onValueChange={(v) => set('colour', v)}>
                <SelectTrigger className="w-full bg-input-background">
                  <SelectValue placeholder="Select colour…" />
                </SelectTrigger>
                <SelectContent>
                  {COLOURS.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Label className="mt-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-foreground">
            Brand or model
          </Label>
          <Input
            value={form.brand}
            onChange={(e) => set('brand', e.target.value)}
            placeholder="e.g. Apple, Nike, Bellroy — leave blank if unknown"
            className="bg-input-background"
          />

          <Label className="mt-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-foreground">
            Distinctive details
          </Label>
          <Textarea
            value={form.distinctiveDetails}
            onChange={(e) => set('distinctiveDetails', e.target.value)}
            placeholder="Stickers, scratches, labels, engravings, charms, accessories present…"
            className="bg-input-background"
          />

          <p className="mt-5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Where & when found
          </p>
          <div className="mt-2 grid grid-cols-2 gap-3">
            <div>
              <Label className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-foreground">
                Location found *
              </Label>
              <Select value={form.location} onValueChange={(v) => set('location', v)}>
                <SelectTrigger className="w-full bg-input-background">
                  <SelectValue placeholder="Select location…" />
                </SelectTrigger>
                <SelectContent>
                  {LOCATIONS.map((l) => (
                    <SelectItem key={l} value={l}>
                      {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-foreground">
                Date found *
              </Label>
              <Input
                type="date"
                value={form.time}
                onChange={(e) => set('time', e.target.value)}
                className="bg-input-background"
              />
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
            {photoError ? (
              <p className="text-sm text-destructive">Photo required before you can continue</p>
            ) : (
              <span />
            )}
            <Button className="rounded-2xl" disabled={!canContinue} onClick={handleContinue}>
              Continue to review
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
