// Lost-item reporting — one uninterrupted flow (spec-claimant.md):
// choose photo or manual entry → fill fields (with templated smart
// suggestions when no photo) → review → submit → confirmation.
import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { Camera, Check, Loader2, Pencil, Sparkles } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { ScreenHeader } from '@/components/claimant/ScreenHeader';
import { ItemThumb } from '@/components/shared/ItemThumb';
import { ITEM_TYPES, LOCATIONS, SCRIPTED_PHOTO_EXTRACTION, suggestionsForItemType } from '@/lib/itemMeta';
import { LoadingBlock } from '@/components/claimant/LoadingBlock';
import { FETCH_DELAY_MS } from '@/lib/useSimulatedLoad';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

// Fake AI latency (spec-general.md §6 — "instant/short-spinner latency").
// Longer than plain fetch/submit latency (FETCH_DELAY_MS) since these steps
// are presented as the AI actually "reading" the photo / "thinking".
const FAKE_AI_DELAY_MS = 2000;

type Step = 'choose' | 'extracting' | 'form' | 'review' | 'submitting' | 'confirm';

interface FormState {
  itemType: string;
  colour: string;
  brand: string;
  location: string;
  time: string; // datetime-local value
  distinctiveDetails: string;
}

const EMPTY_FORM: FormState = { itemType: '', colour: '', brand: '', location: '', time: '', distinctiveDetails: '' };

/** Navigation state set when arriving here from a browsing-grid item
 * (BrowseItemAction) — prefills the fields already known from that item and,
 * for the "verify directly" path, skips the confirm screen to jump straight
 * into a verification session against that exact found item. */
interface ReportFlowNavState {
  itemType?: string;
  location?: string;
  directVerifyFoundItemId?: string;
}

function nowLocal() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

export function ReportFlow() {
  const navigate = useNavigate();
  const location = useLocation();
  const navState = (location.state as ReportFlowNavState | null) ?? null;
  const addLostItemReport = useStore((s) => s.addLostItemReport);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Arriving from a browsing-grid item (BrowseItemAction) already knows type
  // and location — skip straight to the field form instead of the photo/manual
  // choice screen, but a photo can still be added from the form itself below.
  const [step, setStep] = useState<Step>(navState ? 'form' : 'choose');
  const [photo, setPhoto] = useState<string | undefined>();
  const [form, setForm] = useState<FormState>({
    ...EMPTY_FORM,
    itemType: navState?.itemType ?? '',
    location: navState?.location ?? '',
    time: navState ? nowLocal() : '',
  });
  const [reportId, setReportId] = useState<string | null>(null);
  const [suggestionsReady, setSuggestionsReady] = useState(false);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handlePhotoChosen = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      setPhoto(reader.result as string);
      setStep('extracting');
    };
    reader.readAsDataURL(file);
  };

  // Attaching a photo directly from the field form (as opposed to the initial
  // "What did you lose?" choice) is data-only — it does not trigger the
  // scripted vision-extraction/auto-fill flow, since the fields are already
  // being filled in manually.
  const handlePhotoAttached = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => setPhoto(reader.result as string);
    reader.readAsDataURL(file);
  };

  // Simulated vision-extraction latency (spec-general.md §6).
  useEffect(() => {
    if (step !== 'extracting') return;
    const timer = setTimeout(() => {
      setForm((f) => ({ ...f, ...SCRIPTED_PHOTO_EXTRACTION, time: f.time || nowLocal() }));
      setStep('form');
    }, FAKE_AI_DELAY_MS);
    return () => clearTimeout(timer);
  }, [step]);

  const handleManual = () => {
    setPhoto(undefined);
    setForm((f) => ({ ...f, time: f.time || nowLocal() }));
    setStep('form');
  };

  // Simulated "thinking of smart suggestions" latency, re-triggered whenever
  // the category changes (spec-general.md §6). Only relevant on the no-photo
  // path — the photo path skips suggestions entirely.
  useEffect(() => {
    if (photo || !form.itemType) {
      setSuggestionsReady(false);
      return;
    }
    setSuggestionsReady(false);
    const timer = setTimeout(() => setSuggestionsReady(true), FAKE_AI_DELAY_MS);
    return () => clearTimeout(timer);
  }, [form.itemType, photo]);

  const canContinue = form.itemType && form.colour && form.location && form.time;

  const handleSubmit = () => setStep('submitting');

  // Simulated "submitting your report" latency (spec-general.md §6).
  useEffect(() => {
    if (step !== 'submitting') return;
    const timer = setTimeout(() => {
      const report = addLostItemReport({
        itemType: form.itemType,
        colour: form.colour,
        brand: form.brand,
        location: form.location,
        time: new Date(form.time).toISOString(),
        distinctiveDetails: form.distinctiveDetails,
        photo,
      });
      setReportId(report.id);
      if (navState?.directVerifyFoundItemId) {
        navigate(`/claimant/verify/${report.id}/${navState.directVerifyFoundItemId}`, { replace: true });
        return;
      }
      setStep('confirm');
    }, FETCH_DELAY_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  if (step === 'choose') {
    return (
      <div className="flex h-full flex-col overflow-y-auto pb-6">
        <ScreenHeader title="Report" back={{ label: 'Home', to: '/claimant' }} />
        <div className="px-6 pt-2">
          <h2 className="text-2xl font-semibold text-foreground">What did you lose?</h2>
          <p className="mt-1 text-sm text-muted-foreground">A photo takes 10 seconds and fills the form for you.</p>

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
            className="mt-6 flex w-full flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-border py-10 text-center"
          >
            <span className="flex size-12 items-center justify-center rounded-2xl bg-muted">
              <Camera className="size-5" />
            </span>
            <span className="text-sm font-medium text-foreground">Add a photo</span>
            <span className="text-xs text-muted-foreground">Camera or photo library</span>
          </button>

          <p className="mt-3 flex items-start gap-1.5 text-xs text-muted-foreground">
            <Sparkles className="mt-0.5 size-3.5 shrink-0" />
            We'll read the item type, colour, and any visible marks from your photo — you just confirm before
            submitting.
          </p>

          <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
            <div className="h-px flex-1 bg-border" />
            or
            <div className="h-px flex-1 bg-border" />
          </div>

          <button
            type="button"
            onClick={handleManual}
            className="flex w-full items-center justify-between rounded-2xl bg-card px-4 py-3.5 text-left shadow-sm"
          >
            <span>
              <span className="block text-sm font-medium text-foreground">Describe it myself</span>
              <span className="block text-xs text-muted-foreground">Fill in the details by hand</span>
            </span>
            <span className="text-muted-foreground">→</span>
          </button>
        </div>
      </div>
    );
  }

  if (step === 'extracting') {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
        <div className="flex size-16 items-center justify-center rounded-full bg-accent">
          <Loader2 className="size-6 animate-spin text-accent-foreground" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-foreground">Reading your photo…</h2>
          <p className="mt-1 text-sm text-muted-foreground">Detecting item type, colour, and any visible marks.</p>
        </div>
      </div>
    );
  }

  if (step === 'form') {
    const suggestions = form.itemType ? suggestionsForItemType(form.itemType) : [];
    return (
      <div className="flex h-full flex-col overflow-y-auto pb-6">
        <ScreenHeader title="Report" back={{ label: 'Back', to: '/claimant' }} />
        <div className="px-6 pt-2">
          <div className="h-1 w-full rounded-full bg-border">
            <div className="h-1 w-1/3 rounded-full bg-primary" />
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handlePhotoAttached(file);
            }}
          />
          {photo ? (
            <div className="mt-4 aspect-video w-full overflow-hidden rounded-2xl">
              <ItemThumb itemType={form.itemType || 'item'} unlockedPhoto={photo} />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-4 flex w-full items-center justify-between rounded-2xl border border-dashed border-border px-4 py-3 text-left"
            >
              <span>
                <span className="block text-sm font-medium text-foreground">Add a photo</span>
                <span className="block text-xs text-muted-foreground">Attached with your report</span>
              </span>
              <Camera className="size-4 shrink-0 text-muted-foreground" />
            </button>
          )}

          <p className="mt-5 text-base font-semibold text-foreground">What was it?</p>
          <Label className="mt-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-foreground">
            Category
          </Label>
          <Select value={form.itemType} onValueChange={(v) => set('itemType', v)}>
            <SelectTrigger className="w-full rounded-2xl bg-input-background py-3">
              <SelectValue placeholder="Choose a category…" />
            </SelectTrigger>
            <SelectContent>
              {ITEM_TYPES.map((t) => (
                <SelectItem key={t} value={t}>
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <p className="mt-6 text-base font-semibold text-foreground">What did it look like?</p>
          <Label className="mt-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-foreground">
            Colour
          </Label>
          <Input
            value={form.colour}
            onChange={(e) => set('colour', e.target.value)}
            placeholder="Main colour — e.g. Black, Silver, Navy"
            className="rounded-2xl bg-input-background py-3"
          />

          <Label className="mt-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-foreground">
            Brand or model
          </Label>
          <Input
            value={form.brand}
            onChange={(e) => set('brand', e.target.value)}
            placeholder="Optional — e.g. Apple, Nike, Bellroy"
            className="rounded-2xl bg-input-background py-3"
          />

          <Label className="mt-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-foreground">
            Distinctive marks
          </Label>
          {!photo && suggestions.length > 0 && !suggestionsReady && (
            <div className="mb-3 flex items-center gap-2 rounded-2xl bg-accent p-3 text-xs text-accent-foreground">
              <Loader2 className="size-3.5 animate-spin" />
              Thinking of helpful questions for a {form.itemType.toLowerCase()}…
            </div>
          )}
          {!photo && suggestions.length > 0 && suggestionsReady && (
            <div className="mb-2 flex flex-col gap-1 rounded-2xl bg-accent p-3">
              <p className="flex items-center gap-1.5 text-xs font-medium text-accent-foreground">
                <Sparkles className="size-3.5" />
                Common for {form.itemType || 'a lost item'}
              </p>
              <ul className="list-disc pl-4 text-xs text-accent-foreground/80">
                {suggestions.map((prompt) => (
                  <li key={prompt}>{prompt}</li>
                ))}
              </ul>
            </div>
          )}
          <Textarea
            value={form.distinctiveDetails}
            onChange={(e) => set('distinctiveDetails', e.target.value)}
            placeholder="Stickers, scratches, labels, charms…"
            className="rounded-2xl bg-input-background"
          />

          <p className="mt-6 text-base font-semibold text-foreground">Where and when?</p>
          <Label className="mt-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-foreground">
            Last seen
          </Label>
          <Select value={form.location} onValueChange={(v) => set('location', v)}>
            <SelectTrigger className="w-full rounded-2xl bg-input-background py-3">
              <SelectValue placeholder="Choose a location…" />
            </SelectTrigger>
            <SelectContent>
              {LOCATIONS.map((l) => (
                <SelectItem key={l} value={l}>
                  {l}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Label className="mt-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-foreground">
            When
          </Label>
          <Input
            type="datetime-local"
            value={form.time}
            onChange={(e) => set('time', e.target.value)}
            className="rounded-2xl bg-input-background py-3"
          />

          <Button className="mt-6 w-full rounded-2xl py-3.5" disabled={!canContinue} onClick={() => setStep('review')}>
            Continue
          </Button>
        </div>
      </div>
    );
  }

  if (step === 'review') {
    const rows: [string, string][] = [
      ['Type', form.itemType],
      ['Colour', form.colour],
      ['Brand or model', form.brand || '—'],
      ['Distinctive marks', form.distinctiveDetails || '—'],
      ['Last seen', form.location],
      ['When', new Date(form.time).toLocaleString()],
    ];
    return (
      <div className="flex h-full flex-col overflow-y-auto pb-6">
        <ScreenHeader title="Report" back={{ label: 'Back', to: '/claimant/report' }} />
        <div className="px-6 pt-2">
          <div className="h-1 w-full rounded-full bg-border">
            <div className="h-1 w-2/3 rounded-full bg-primary" />
          </div>
          <h2 className="mt-5 text-xl font-semibold text-foreground">Here's your report</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            This is exactly what we'll store. Tap any field to correct it.
          </p>

          {photo && (
            <div className="mt-4 aspect-video w-full overflow-hidden rounded-2xl">
              <ItemThumb itemType={form.itemType || 'item'} unlockedPhoto={photo} />
            </div>
          )}

          <div className="mt-4 divide-y divide-border rounded-2xl bg-card shadow-sm">
            {rows.map(([label, value]) => (
              <button
                key={label}
                type="button"
                onClick={() => setStep('form')}
                className="flex w-full items-center justify-between px-4 py-3 text-left"
              >
                <span>
                  <span className="block text-xs text-muted-foreground">{label}</span>
                  <span className="block text-sm text-foreground">{value}</span>
                </span>
                <Pencil className="size-3.5 shrink-0 text-muted-foreground" />
              </button>
            ))}
          </div>

          <Button className="mt-6 w-full rounded-2xl py-3.5" onClick={handleSubmit}>
            Submit report
          </Button>
        </div>
      </div>
    );
  }

  if (step === 'submitting') {
    return (
      <div className="flex h-full flex-col overflow-y-auto pb-6">
        <ScreenHeader title="Report" />
        <LoadingBlock label="Submitting your report…" />
      </div>
    );
  }

  // step === 'confirm'
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground">
        <Check className="size-7" />
      </div>
      <div>
        <h2 className="text-xl font-semibold text-foreground">Report filed</h2>
        <p className="mt-1 text-sm text-muted-foreground">We're searching the found-items log now.</p>
      </div>
      <div className="w-full rounded-2xl bg-card p-4 shadow-sm">
        <p className="text-xs text-muted-foreground">Your report ID</p>
        <p className="text-lg font-semibold tracking-wide text-foreground">RCL-{reportId?.toUpperCase()}</p>
        <p className="mt-1 text-xs text-muted-foreground">Keep this in case you need to follow up</p>
      </div>
      <div className="w-full space-y-2 text-left text-sm text-foreground">
        <p>🔔 You'll be notified in the app if there's a match</p>
        <p className="text-xs text-muted-foreground">Most matches surface within 24–72 hours.</p>
      </div>
      <div className="mt-2 flex w-full flex-col gap-2">
        <Button className="w-full rounded-2xl py-3.5" onClick={() => navigate('/claimant')}>
          Back to home
        </Button>
        <button type="button" onClick={() => navigate('/claimant/browse')} className="text-sm font-medium text-primary">
          View the found-items board →
        </button>
      </div>
    </div>
  );
}
