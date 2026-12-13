# INIT — brief for the next agent

You are picking up the **Reclaim** prototype. The design baseline has been pulled from Figma and stored. Nothing has been built yet. This file tells you what exists, what is decided, and what to do first.

---

## 1. Read these, in this order

1. `CLAUDE.md` — hard rules. **Do not invent features, flows, screens, fields, or behaviour. If something is missing or ambiguous, stop and ask.**
2. `docs/spec-general.md` — system idea, shared-data rule, how to fake the AI/backend, terminology, seed data, disclosure rule, non-goals.
3. `docs/spec-claimant.md`, `docs/spec-staff.md`, `docs/spec-admin.md` — per-role acceptance criteria.
4. `docs/design/DESIGN-BASELINE.md` — the design system: tokens, fonts, component kit, dependencies, visual conventions.
5. `docs/design/figma-versions.md` — why you must **not** try to pull screens from Figma, and the rules for building from screenshots.

## 2. What is already done

- Design baseline pulled from Figma Make file `KXrfuTg3sqEgw43JAQL3EM` and stored in `docs/design/`:
  - `theme.css` — the full token set (light + dark), verbatim. Import as-is.
  - `fonts.css` — DM Sans (all UI) + Instrument Serif (the "Reclaim" wordmark only).
  - `DESIGN-BASELINE.md` — token table, shadcn/ui component inventory, dependency list, visual conventions lifted from the Figma source.
- `docs/design/screens/` — 21 screenshots of the designed screens, supplied by the user.

## 3. Decisions already made — do not relitigate

- **The Figma MCP cannot reach the screen designs.** The file is a Figma Make file; MCP only returns its *latest* version, which holds just the signup screen. Version history is not addressable. **Do not burn time re-attempting this.** Screens come from `docs/design/screens/`.
- **Palette is Figma's deep indigo (`--primary: #1e1b4b`), not a literal MMU blue.** `spec-general.md` §9 says "MMU blue-based"; §10 makes Figma the source of truth. Figma wins. Use `theme.css` unmodified.
- **Never eyedrop colours, type, or spacing out of a screenshot.** Screenshots give layout, hierarchy, and copy. Everything else comes from `DESIGN-BASELINE.md`.

## 4. Screen ↔ screenshot map

| Spec screen | Screenshot |
|---|---|
| Login (claimant, mobile) | `login/mobile.png` |
| Login (staff/admin, desktop) | `login/web.png` |
| Claimant — create account | `claimant register/create account.png` |
| Claimant — file lost-item report | `claimant report submission/step1-manual-or-photo.png` → `step2-manual-form-filling.png` → `step3-form-review.png` → `step4-form-submission.png` |
| Claimant — browse found items | `claimant browse items/browsing.png` |
| Claimant — home + notification, status tracker, ranked match list | `claimant match/step1_claimant_homepage_with_notification.png` → `step2_clicks_notification_and_checks_status_and_matches_items.png` → `step3_clicks_matches_items_and_sees_list.png` |
| Claimant — verification session | `claimant verification/answering.png`, `pass.png`, `fail.png` |
| Staff — found-item registration | `staff registration/filling form.png` → `review form.png` |
| Staff — ranked review + direct release | `staff review/ranked list view and direct release.png` |
| Staff — handover queue | `staff review/handover queue.png` |
| Admin — create staff account | `admin/create staff account.png` |
| Admin — suspend / ban user | `admin/ban or suspend user.png` |
| Admin — delete report | `admin/delete report.png` |
| **Homepage / role selector** | **none — see below** |

**The homepage / role selector has no screenshot.** It is a prototype-only construct required by `spec-general.md` §4 (it does not exist in the real design). This is the **one** screen you are authorized to compose yourself: three routes — Claimant, Staff, Administrator — built from shadcn primitives and the tokens in `DESIGN-BASELINE.md`. Keep it plain. Do not extend this authorization to any other screen.

Login screens are **bypassed** per §4 — any input proceeds, never block entry. Build them for visual completeness only if cheap; the role selector goes straight into each interface.

## 5. Your first task: scaffold (no screens yet)

The repo is bare Vite + React 19 + TypeScript. No Tailwind, no UI kit, no router, no store. Before any screen is built:

1. **Install the stack** per `DESIGN-BASELINE.md` §6 — Tailwind v4 + `@tailwindcss/vite` + `tw-animate-css`, shadcn/ui (CVA, clsx, tailwind-merge, Radix), `lucide-react`, `sonner`, `react-router`, `react-hook-form`. Prefer packages over hand-rolling — `CLAUDE.md` is explicit about this.
2. **Wire the CSS entry** exactly as `DESIGN-BASELINE.md` §6 shows, importing `theme.css` and `fonts.css` (copy them into `src/styles/`, keep `docs/design/` as the read-only source of record).
3. **Routing** — `/` role selector, `/claimant/*`, `/staff/*`, `/admin/*`. Claimant renders inside a fixed 390×844 phone frame (see the frame spec in `DESIGN-BASELINE.md` §7); staff and admin are full-width desktop.
4. **One shared in-memory store** for all three roles. This is the single most important behaviour in the prototype — `spec-general.md` §5. Changes made in one role must appear live in the others with no refresh. Resets to seed on page refresh; no persistence.
5. **Seed data** per `spec-general.md` §8 — every dashboard non-empty and interlinked on load, including the scripted match confidences and the ≥3 scripted verification questions/answers per found item (§6).

Do not start on screens until the store and seed data pass the acceptance tests in `spec-general.md` §5.

## 6. Rules that will get you in trouble if you skip them

- **Disclosure rule** (`spec-general.md` §11): a found item's photo, colour, brand, and distinctive attributes are hidden from a claimant until they pass verification. Only item type and found location may show pre-verification. Enforce in **every** claimant-facing view — ranked match list included.
- **Terminology** (§7) is exact: claimant, staff officer, administrator, lost-item report, found-item record, ranked match list, match confidence, verification session, recovery case, handover queue, direct release, status tracker. No synonyms in UI copy.
- **No backend, no real AI, no persistence** (§2, §6, §12). Everything is scripted per-seed.
- If a screenshot shows a field or behaviour the specs don't mention, or the specs demand something no screenshot covers — **stop and ask.** Do not guess.
