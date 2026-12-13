# HANDOFF — Reclaim prototype

Scaffold pass complete and verified. Stopped here deliberately — **no screens built yet**, per the approved plan's checkpoint. Read `CLAUDE.md` → `INIT.md` → the four specs → `DESIGN-BASELINE.md` first if you haven't; this file only covers what those don't already say.

## What's done

- Stack installed and wired: Tailwind v4 (`@tailwindcss/vite`), zustand, react-router 8, react-hook-form, lucide-react, sonner, recharts, motion, CVA/clsx/tailwind-merge. `theme.css`/`fonts.css` copied verbatim into `src/styles/`, CSS entry matches `DESIGN-BASELINE.md` §6 exactly.
- `src/store/types.ts`, `src/store/seed.ts`, `src/store/useStore.ts` — one Zustand singleton, full domain model, seed data covering every state `spec-general.md` §8 requires.
- Routing skeleton: `/`, `/claimant/*`, `/staff/*`, `/admin/*` — all placeholder shells right now, no real UI. Phone frame (390×844) component exists at `src/components/PhoneFrame.tsx` and wraps the claimant route.
- `/__debug` (`src/debug/DevHarness.tsx`) — **temporary**, proves live cross-role propagation. Delete this route + file once real screens can demonstrate the same thing.
- shadcn/ui **not** installed yet — component kit install (`npx shadcn init` + per-component adds) is still needed before building any screen; deferred on purpose, not an oversight.

## Decisions made this session (not in any spec file)

- **State library: Zustand**, user-picked over Context+useReducer / Redux Toolkit — single store, no provider nesting, minimal ceremony.
- **Scope checkpoint enforced**: this pass stops at scaffold + store + seed, explicitly excluding all screens, so the shared-store behavior could be reviewed in isolation before layout work starts.
- Approved plan is saved at `C:\Users\Moham\.claude\plans\read-init-md-get-fluttering-perlis.md` — full rationale and step list there if needed.

## Verification method (matters for how much to trust this)

The Claude-in-Chrome browser tool **cannot reach localhost on this machine** (org policy blocks it — confirmed for both `localhost` and `127.0.0.1`). So this pass was verified without a live browser:
- `npm run build` (tsc + vite) and `npm run lint` (oxlint) both clean.
- Every module confirmed to transform without error via the Vite dev server (curl, 200s, no error overlay).
- The store's actual logic was **executed in Node directly** (not just read) — confirmed the three `spec-general.md` §5 propagation tests, verification pass/fail/close behavior, and the resolved-report delete gate all behave correctly. Method for doing this again is saved in memory (`node-ts-runtime-smoke-test`) if you need to smoke-test store changes without a browser.
- Dev server may still be running on port 5183 from this session — check before starting a new one.

## Known gaps to carry forward

- **Disclosure rule is not enforced anywhere yet.** The store holds full item data (photo, colour, brand, distinctive attributes) with no access control — `spec-general.md` §11 must be enforced at the claimant view/selector layer when those screens are built, not in the store itself.
- shadcn/ui components aren't installed — do this before the first real screen.

## Seed data — concrete IDs worth knowing before wiring screens

- `currentClaimantId = 'user-claimant-1'` — the claimant interface always acts as this one fixed identity, never a picker.
- `found-2` / `lost-2`: the confirmed pairing (confidence 87) — verification session `verify-1` already passed, recovery case `case-1` sits in the handover queue awaiting a staff decision. Use this pairing to demo the verification-to-handover flow.
- `found-1` / `lost-1`: low-confidence candidate (42) — demonstrates "ranked list stays available, nothing obvious yet."
- `found-3` / `lost-3`: fully resolved pairing (case `case-2`, direct-release origin) — demonstrates the closed-loop state and the delete-blocked-when-resolved rule.
- `user-claimant-2` is seeded suspended; `user-claimant-3` is active and owns `lost-3`.

## Store actions already implemented (reuse, don't re-derive)

`addLostItemReport`, `addFoundItemRecord`, `startVerification`, `answerVerification`, `confirmOwnership`, `denyOwnership`, `directRelease`, `approveHandover`, `rejectHandover`, `recordHandover`, `createStaffAccount`, `setUserStatus`, `deleteReport`, `pushNotification`, `markNotificationRead` — all in `src/store/useStore.ts`. Screens should call these, not add parallel logic.

## Next steps, in order

1. Install shadcn/ui + Radix components.
2. Build screens per the screen↔screenshot map in `INIT.md` §4, one at a time, from `docs/design/screens/` — never inventing layout, always asking if a screenshot is missing or contradicts a spec.
3. Enforce the disclosure rule in every claimant-facing view as those screens land.
4. Delete `src/debug/DevHarness.tsx` and its `/__debug` route once claimant/staff/admin screens cover the same propagation proof.
