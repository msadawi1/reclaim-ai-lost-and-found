# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repo layout

- `fyp1-demo/` — **Reclaim** prototype (campus lost-and-found), frontend-only presentation demo. All real code lives here.
- `fyp2-claimant/` — FYP2 claimant mobile app (React Native). Empty, nothing built yet.
- `fyp2-staff-admin/` — FYP2 staff & admin dashboard (Next.js). Empty, nothing built yet.
- `PRODUCT.md` — Impeccable product context for the FYP2 system.
- `design-inspirations/`, `.impeccable/` — untracked design references / Impeccable tool config, not app code.

## FYP1 report repo — READ ONLY

The FYP1 report lives outside this repo at `C:\Users\Moham\Documents\fyp1-report\Template`. **Read only: never edit, create, delete, or run write commands (git included) there.**

- **At the start of every session, read `STATUS.md` there** — current work status.
- `paper.qmd` — the actual report.
- `BACKLOG.md` — tasks still open.

`fyp1-demo/` has its own `CLAUDE.md` with the hard rules (no invented features, exact terminology, disclosure rule). Read it, then `INIT.md` → `docs/spec-*.md` → `docs/design/DESIGN-BASELINE.md` → `HANDOFF_v2.md` (current state; supersedes `HANDOFF.md`). Spec files live in `fyp1-demo/docs/`, not the project root as `fyp1-demo/CLAUDE.md` implies.

**Conflict to know about:** `fyp1-demo/CLAUDE.md` says pull screens from Figma via MCP. `INIT.md` §3 overrides that: the Figma Make file only exposes its latest version via MCP, so screens are built from `fyp1-demo/docs/design/screens/*.png`, and tokens come from `docs/design/theme.css` unmodified (deep indigo `#1e1b4b`, not literal MMU blue). Don't retry Figma MCP for screens.

## Commands (run inside `fyp1-demo/`)

```
npm run dev      # Vite dev server
npm run build    # tsc -b && vite build — the type check
npm run lint     # oxlint
```

No test runner. Verification has been `build` + `lint` clean, plus executing store logic directly in Node 24 (native TS type-stripping; copy store files to a scratch dir, add `.ts` to relative imports, link `zustand` into its `node_modules`, then call `useStore.getState()` actions and assert). Two pre-existing oxlint `only-export-components` warnings in shadcn `button.tsx`/`badge.tsx` are expected.

Claude-in-Chrome cannot reach localhost on this machine (org policy) — rendered UI has never been browser-verified; say so rather than claiming visual correctness.

## Architecture

Stack: React 19 + Vite 8 + TypeScript 6, React Compiler (via `@rolldown/plugin-babel`), Tailwind v4, shadcn/ui on `radix-ui`, `react-router` v8, `zustand`, `react-hook-form`, `sonner`, `motion`. Path alias `@/` → `src/`.

- **One shared in-memory store** — `src/store/useStore.ts` (zustand), types in `store/types.ts`, seed in `store/seed.ts`. All three roles read/write the same store so actions in one role appear live in the others. No backend, no persistence — refresh resets to seed. Reuse existing store actions (listed in `HANDOFF_v2.md`) instead of re-deriving logic in components.
- **Faked AI/backend** — "AI" is scripted inside store actions: `addFoundItemRecord` generates `RankedMatch`es (confidence = 50 + 20 same location + 10 same colour, cap 90); verification questions are multiple-choice built from fixed distractor pools. Fake latency via `src/lib/useSimulatedLoad.ts` (1s fetch; 2s `FAKE_AI_DELAY_MS` for AI-flavoured steps) + `LoadingBlock`. Shared scripted constants in `src/lib/itemMeta.ts`.
- **Routing** — `App.tsx`: `/` role selector (login bypassed), `/claimant/*`, `/staff/*`, `/admin/*`, each a sub-router in `src/routes/{Claimant,Staff,Admin}App.tsx` with screens under `src/routes/<role>/`. Claimant renders inside `PhoneFrame` (mobile); staff/admin share `components/shared/DesktopShell` via `StaffShell`/`AdminShell`.
- **Disclosure rule** — found-item photo/colour/brand/distinctive details stay hidden from claimants until verification passes. Verification questions must only test those hidden fields, never `itemType`/`location` (already visible to claimants — a past leak bug). `components/shared/ItemThumb` handles disclosure-safe thumbnails.
- **Presenter mode** — `presenterMode` in the store, toggled by global `PresenterToggle`; wrap any deliberately hidden value in `<DebugReveal>` so presenters can show it without weakening the real gate.
- `src/debug/DevHarness.tsx` + `/__debug` route are temporary and slated for deletion.
- `src/components/ui/` is stock shadcn — prefer composing over editing.
