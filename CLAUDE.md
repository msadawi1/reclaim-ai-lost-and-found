# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project summary

**Reclaim** is an AI-assisted lost-and-found system for the MMU Cyberjaya campus (final year project). It replaces the manual counter-and-logbook process and tackles a trade-off: publishing found-item photos helps owners, but also helps false claimants.   

1. Security staff log a found item with a photo; AI extracts its attributes and staff review them.
2. A claimant describes their lost item, and the system ranks likely matches from the text.
3. The claimant answers questions about hidden attributes. The photo and details stay hidden until they pass.
4. Staff make the final handover decision.

There are three roles: claimant (mobile app), staff officer and administrator (web dashboard).

- **FYP1 (done):** research, requirements, design and a frontend-only prototype.
- **FYP2 (current):** build the full working system, evaluate it (matching accuracy, false-claim deterrence, response time, user feedback) and write the final report.

## Repo layout

- `backend/` — FYP2 API (FastAPI + PostgreSQL/pgvector). Foundations only: config, DB session, health checks, exception handlers, logging with request IDs, one test. No features, tables or migrations yet.
- `claimant-app/` — FYP2 claimant mobile app (Expo / React Native). Home and browse UI on sample data; not connected to the backend.
- `staff-app/` — FYP2 staff & admin dashboard (Next.js). Not started; the folder is empty.
- `fyp1-demo/` — FYP1 **Reclaim** prototype (campus lost-and-found), frontend-only presentation demo. Secondary evidence for FYP2, not requirements.
- `README.md` — project overview and the folder structure principles for the backend and both apps. Read it before adding or moving code.
- `STATUS.md` — current FYP2 status, scope, attribute schema and decisions. Source of truth.
- `PRODUCT.md` — FYP2 product context: terminology, principles, constraints. `STATUS.md` overrides it.
- `DESIGN.md` — FYP2 design system ("Ocean Orchid"), shared by both FYP2 apps. Does not apply to `fyp1-demo/`.
- `docs/architecture/` — current system architecture and its decision history (ADRs).
- `docs/evals/` — AI evaluation plan and results. Don't edit `evaluation-plan.md` unless the user says so.
- `evals/` — evaluation files: prompts, datasets, runs and scripts. Prompts are versioned: add a new file, don't edit an old one.
- `.github/workflows/backend.yml` — backend CI: Ruff, then pytest, on every push.
- `docs/domain/` — feature list mapped to the FYP1 requirements (`features.md`) and the Security Department's lost-and-found SOP.
- `design-inspirations/`, `.impeccable/` — design references / Impeccable tool config, not app code.

## Current status — `STATUS.md`

**At the start of every session, read `STATUS.md` in the repo root.** Make status updates there.

**`STATUS.md` is the source of truth for FYP2.** Where it conflicts with the report, `PRODUCT.md` or any other doc, follow `STATUS.md`. For example, its locked attribute schema makes category and primary/secondary colour public, even though older docs keep colour hidden. Brand, material, size, shape, distinctive marks and the photo stay hidden until verification passes.

## Architecture docs (`docs/architecture/`)

- **`architecture.md` is the current state**, like the codebase. It always describes the whole architecture as it is now. Read it before architectural work, and check its status.
- **`adr/` is the decision history**, like the commit log. One dated file per decision. Use it to see when and why something changed, not to learn the current design.

When the architecture changes:

1. Add an ADR, `adr/NNN-short-title.md`, copied from `adr/template.md`. Number them in order, starting at `001`.
2. Edit `architecture.md` in place to match, and update its date. Don't create versioned copies.

Don't rewrite old ADRs. If a decision is reversed, add a new ADR and mark the old one `Superseded by ADR-NNN`. Only the user marks an ADR `Accepted` or changes the architecture's status to verified. Never invent the reasons behind a decision; ask for them.

## FYP1 report repo — READ ONLY

The FYP1 report lives outside this repo at `C:\Users\Moham\Documents\fyp1-report\Template`. **Read only: never edit, create, delete, or run write commands (git included) there.**

- `paper.qmd` — the actual report.
- `BACKLOG.md` — tasks still open.
- `STATUS.md` — old copy, no longer used. Use the one in this repo's root.

## Backend (`backend/`)

Read `backend/README.md` before adding code: it defines the structure, the layers and what each may import (`router → service → repository → models`). Never return an ORM model from a router. Code is organised by domain (`accounts`, `found_items`, `lost_reports`, `matching`, `claims`), then by feature, with common code in `app/shared/`. The README shows the target layout; the domain folders are still empty. Create a feature folder only when building that feature. Tests go in the top-level `tests/`, with one folder per domain and one file per feature.

Python 3.13, managed with `uv`. Run inside `backend/`:

```
docker compose up -d             # Postgres 18 + pgvector on :5432, Keycloak on :8080; does not restart after a reboot
uv sync                          # install dependencies
uv run fastapi dev app/main.py   # dev server
uv run alembic current           # check migration state / DB connection
uv run ruff check .              # lint
uv run pytest                    # tests
```

- Copy `.env.example` to `.env` for `DATABASE_URL` and the passwords `compose.yaml` needs. Never commit `.env`.
- Keep the Windows `postgresql-x64-15` service stopped; it can clash on port 5432.
- Import every new model in `app/models.py`, or `init_db` and Alembic autogenerate won't see it.
- `init_db()` runs `create_all` on startup, so new tables can appear before Alembic has a migration for them and autogenerate will then miss them.

## Claimant app (`claimant-app/`)

Read `claimant-app/AGENTS.md` first (Expo SDK rules, commands). Run inside `claimant-app/`:

```
npx expo start
npx expo lint
npx tsc --noEmit
```

- Structure (see the root `README.md`): `src/app/` for routes, `src/features/<domain>/<feature>/` for everything a feature owns, `src/shared/` for what several features use. Imports go `app → features → shared`; features never import each other, and outside code imports only a feature's `index.ts`.
- Screens get data through TanStack Query hooks over the repository interface in each feature's `api.ts`. Replace the sample implementation there to connect the backend; don't fetch in components.
- `FoundItemListing` (`src/shared/schemas/found-item.ts`) deliberately omits hidden fields. Don't add brand, material, size, shape or distinctive marks to it. It also omits colour, which predates the `STATUS.md` schema making colour public. Its `photo` and `foundAt` fields are open decisions marked `TODO` there.
- `src/theme-lab/` and `src/app/live-settings.tsx` are dev tools, not product features.

## FYP1 demo (`fyp1-demo/`)

Everything below applies only to `fyp1-demo/`.

`fyp1-demo/` has its own `CLAUDE.md` with the hard rules (no invented features, exact terminology, disclosure rule). Read it, then `INIT.md` → `docs/spec-*.md` → `docs/design/DESIGN-BASELINE.md` → `HANDOFF_v2.md` (current state; supersedes `HANDOFF.md`). Spec files live in `fyp1-demo/docs/`, not the project root as `fyp1-demo/CLAUDE.md` implies.

**Conflict to know about:** `fyp1-demo/CLAUDE.md` says pull screens from Figma via MCP. `INIT.md` §3 overrides that: the Figma Make file only exposes its latest version via MCP, so screens are built from `fyp1-demo/docs/design/screens/*.png`, and tokens come from `docs/design/theme.css` unmodified (deep indigo `#1e1b4b`, not literal MMU blue). Don't retry Figma MCP for screens.

### Commands (run inside `fyp1-demo/`)

```
npm run dev      # Vite dev server
npm run build    # tsc -b && vite build — the type check
npm run lint     # oxlint
```

No test runner. Verification has been `build` + `lint` clean, plus executing store logic directly in Node 24 (native TS type-stripping; copy store files to a scratch dir, add `.ts` to relative imports, link `zustand` into its `node_modules`, then call `useStore.getState()` actions and assert). Two pre-existing oxlint `only-export-components` warnings in shadcn `button.tsx`/`badge.tsx` are expected.

Claude-in-Chrome cannot reach localhost on this machine (org policy) — rendered UI has never been browser-verified; say so rather than claiming visual correctness.

### Architecture

Stack: React 19 + Vite 8 + TypeScript 6, React Compiler (via `@rolldown/plugin-babel`), Tailwind v4, shadcn/ui on `radix-ui`, `react-router` v8, `zustand`, `react-hook-form`, `sonner`, `motion`. Path alias `@/` → `src/`.

- **One shared in-memory store** — `src/store/useStore.ts` (zustand), types in `store/types.ts`, seed in `store/seed.ts`. All three roles read/write the same store so actions in one role appear live in the others. No backend, no persistence — refresh resets to seed. Reuse existing store actions (listed in `HANDOFF_v2.md`) instead of re-deriving logic in components.
- **Faked AI/backend** — "AI" is scripted inside store actions: `addFoundItemRecord` generates `RankedMatch`es (confidence = 50 + 20 same location + 10 same colour, cap 90); verification questions are multiple-choice built from fixed distractor pools. Fake latency via `src/lib/useSimulatedLoad.ts` (1s fetch; 2s `FAKE_AI_DELAY_MS` for AI-flavoured steps) + `LoadingBlock`. Shared scripted constants in `src/lib/itemMeta.ts`.
- **Routing** — `App.tsx`: `/` role selector (login bypassed), `/claimant/*`, `/staff/*`, `/admin/*`, each a sub-router in `src/routes/{Claimant,Staff,Admin}App.tsx` with screens under `src/routes/<role>/`. Claimant renders inside `PhoneFrame` (mobile); staff/admin share `components/shared/DesktopShell` via `StaffShell`/`AdminShell`.
- **Disclosure rule** — found-item photo/colour/brand/distinctive details stay hidden from claimants until verification passes. Verification questions must only test those hidden fields, never `itemType`/`location` (already visible to claimants — a past leak bug). `components/shared/ItemThumb` handles disclosure-safe thumbnails.
- **Presenter mode** — `presenterMode` in the store, toggled by global `PresenterToggle`; wrap any deliberately hidden value in `<DebugReveal>` so presenters can show it without weakening the real gate.
- `src/debug/DevHarness.tsx` + `/__debug` route are temporary and slated for deletion.
- `src/components/ui/` is stock shadcn — prefer composing over editing.
