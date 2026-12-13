# HANDOFF v2 — Reclaim prototype

Supersedes `HANDOFF.md` for current state (that file still has useful historical
decisions from the scaffold pass — not repeated here). All three role interfaces
are now built: claimant, staff, admin. Read `CLAUDE.md` → `INIT.md` → the four
specs → `DESIGN-BASELINE.md` first if you haven't; this file only covers what
those don't already say.

## What's done this session

### Claimant (`src/routes/claimant/*`, wrapped in `PhoneFrame`)
- `ClaimantHome`, `ReportFlow`, `BrowseFound`, `ReportDetails`, `RankedMatches`,
  `Verification` — full report → browse → ranked matches → verify → handover
  flow, from `spec-claimant.md` and `docs/design/screens/claimant */*`.
- **Photo upload is functional** — `FileReader.readAsDataURL` → base64 saved
  into the store via `addLostItemReport`, not a placeholder.
- Verification is **multiple-choice** (deviates from the store's original
  free-text design — added `options: string[]` to `VerificationQuestion` in
  `src/store/types.ts`, with fixed distractor pools in `useStore.ts`). Only
  quizzes on fields the disclosure rule actually hides (colour/brand/
  distinctiveDetails) — deliberately never itemType/location, since those are
  visible pre-verification and a leak was caught and fixed mid-session.
- Status tracker uses the spec's exact stages (`filed → searching → matched →
  resolved`), not the screenshot's alternate labels — terminology hard rule won.
- No email anywhere (screenshots' "you'll get an email" copy dropped) — in-app
  notifications only, per spec.

### Staff (`src/routes/staff/*`, `StaffShell` full-width desktop)
- `StaffDashboard`, `FoundItemsList`, `RegisterFoundItem`, `LostReportsList`,
  `CaseReview` (ranked review + direct release, one screen), `HandoverQueue`
  (approve/reject/record, side-by-side found-item vs. claimant-report + real
  verification Q&A when it exists).
- **Store change**: `addFoundItemRecord` now generates a scripted `RankedMatch`
  for every non-resolved lost report sharing the new item's type (confidence =
  50 base + 20 same-location + 10 same-colour, capped 90) — previously it
  created zero matches, which couldn't satisfy the spec's "matching runs in the
  background on submit" criterion for anything registered live in the demo.
- Record management (Found Items / Lost Reports lists) is **view + search
  only** — no field-editing UI, since no store action supports post-creation
  edits and no screenshot specifies one.
- Dropped the review-screenshot's "Storage location"/"Staff notes" fields —
  not in spec or the `FoundItemRecord` type.

### Admin (`src/routes/admin/*`, `AdminShell` full-width desktop, separate nav from staff)
- `CreateStaffAccount`, `SuspendBanUser`, `DeleteReport` — all three spec-admin.md
  actions.
- Role field on create-staff is a **locked, non-editable "Security Staff"**
  display, not a real selector — spec forbids creating more admins and the
  store's `createStaffAccount` has no role param at all.
- **Reactivate action added** (not in spec or screenshot) so a suspended/banned
  user isn't a dead end in a live demo — `setUserStatus(userId, 'active')`.
- "Reason for deletion" field on Delete Report kept for visual fidelity but is
  **UI-only, never persisted** — no audit-trail concept exists anywhere in this
  prototype (no store field, no log). Said so in the component's own comment.
- Dropped the screenshot's "notified by email" copy; replaced its "Student"/
  "Staff" tags with the exact terms **Claimant**/**Staff officer**.

### Shared infrastructure added this session
- `src/lib/useSimulatedLoad.ts` (`FETCH_DELAY_MS = 1000`) + `LoadingBlock` —
  every fetch/submit-shaped action across all three roles shows a ~1s fake
  spinner (browse, list loads, verification start/answer-check, direct
  release, approve/reject/record, create/suspend/ban/delete). AI-flavoured
  steps (photo extraction, smart-suggestion "thinking") use a separate 2s
  delay (`FAKE_AI_DELAY_MS`) — intentionally longer, per spec-general.md §6's
  "instant, or a short fake spinner" language applied unevenly on purpose (AI
  should feel like it's "working").
- `src/components/shared/{ItemThumb,DesktopShell}.tsx` — role-agnostic,
  extracted after the pattern showed up identically in 2+ places
  (`ItemThumb` was claimant-only, staff needed the same disclosure-safe
  emoji/photo logic; `DesktopShell` was staff-only, admin needed the identical
  sidebar/nav/footer layout — only nav config and copy differ).
- `src/lib/itemMeta.ts` gained shared constants (`SCRIPTED_PHOTO_EXTRACTION`,
  `LOCATIONS`, `COLOURS`) so claimant and staff report/registration flows fake
  the same "AI" identically instead of duplicating literals.
- **Presenter/debug-reveal mechanism** (`presenterMode`/`togglePresenterMode`
  in the store, global `<PresenterToggle>` floating button in `App.tsx`,
  `<DebugReveal>` wrapper component) — reveals every disclosure-hidden value
  (found-item photo/colour/brand/details in claimant browse & ranked matches;
  each verification question's expected answer) without guessing what's behind
  the gate. Off by default; never weakens the real disclosure rule.
- `src/components/staff/StatusBadge.tsx` — one status→color/label mapping,
  extended this session to also cover `UserStatus` (active/suspended/banned)
  for admin's user list, reused instead of a second badge component.

## Bugs caught and fixed mid-session (worth knowing about, not re-introducing)

- **Verification questions leaked public info**: `defaultQuestionsFor` originally
  asked "Where was it lost?" — location is shown on the claimant's own ranked
  match card *before* verification, so the question just asked the claimant to
  read back info already on screen. Fixed to only quiz on colour/brand/
  distinctive-details (the fields disclosure actually hides). Same bug existed
  in the seeded `verify-1` session — fixed there too.
- **Double-confirm on ownership**: `confirmOwnership` never sets `closed` on
  the verification session, so revisiting the passed-verification screen after
  already confirming would re-show "This is my item" and could create a second
  `RecoveryCase` for the same pairing. Guarded in `Verification.tsx` by
  checking whether a `recoveryCase` already references the session.
- **Handover queue button branching**: originally branched only on
  `state === 'awaiting-decision'` vs. "else show Record handover" — after
  rejecting a case (state becomes `'rejected'`) it would've incorrectly shown
  "Record handover" on a closed case. Fixed to branch on all four
  `HandoverState` values explicitly; reject/record now navigate back to the
  queue so the next open case auto-selects.

## Verification method (matters for how much to trust this)

Claude-in-Chrome **cannot reach localhost on this machine** (org policy,
confirmed both `localhost` and `127.0.0.1`) — every pass this session was
verified without a live browser:
- `npm run build` (tsc + vite) and `npm run lint` (oxlint) clean after every
  change; only warnings remaining are two pre-existing stock-shadcn
  `only-export-components` notices in `button.tsx`/`badge.tsx` (harmless,
  upstream files).
- Store logic actually **executed in Node** (not just read) after every store
  change — the method is saved in memory (`node-ts-runtime-smoke-test`).
  This session's smoke tests covered: multiple-choice question generation +
  distractor inclusion, fail→closed→no-retry, idempotent session reuse,
  `confirmOwnership`/`denyOwnership` side effects (claimant pass); scripted
  match generation on `addFoundItemRecord` (same-type match created with the
  right confidence, no match when nothing shares the type, resolved lost
  reports excluded) plus a full regression pass on
  `directRelease`/`approveHandover`/`rejectHandover`/`recordHandover` (staff
  pass); `createStaffAccount`/`setUserStatus`/`deleteReport` regression,
  confirming no store changes were needed for admin.
- **No screen has been seen rendered in an actual browser.** Layout/copy was
  built against the screenshots in `docs/design/screens/*` and the tokens in
  `DESIGN-BASELINE.md`, but visual fidelity is unverified — this is the
  biggest open risk carried forward.

## Known gaps / deliberate scope cuts

- **Record management (staff) is view + search only** — no field-editing UI
  post-creation; the store has no update action for `FoundItemRecord` or
  `LostItemReport`. If real editing is needed later, that's a new store action
  plus new screens, not a small patch.
- **`src/debug/DevHarness.tsx` and its `/__debug` route are still present** —
  all three real interfaces now demonstrate the same cross-role propagation
  it was built to prove. Safe to delete; just hasn't been done yet.
- **Reason-for-deletion field (admin) is decorative** — required in the UI,
  never persisted. If a real audit trail is ever wanted, that's new store
  shape, not present today.
- Chunk-size build warning (single ~510KB JS bundle, no code-splitting) —
  harmless for a prototype demo, not addressed.

## Store actions (all in `src/store/useStore.ts`, reuse — don't re-derive)

`addLostItemReport`, `addFoundItemRecord` (now also generates scripted
`RankedMatch`es), `startVerification`, `answerVerification`, `confirmOwnership`,
`denyOwnership`, `directRelease`, `approveHandover`, `rejectHandover`,
`recordHandover`, `createStaffAccount`, `setUserStatus`, `deleteReport`,
`pushNotification`, `markNotificationRead`, `togglePresenterMode`.

## Next steps, in order

1. **Validate the functional requirements against this running prototype.**
   Go spec-by-spec (`spec-general.md`, `spec-claimant.md`, `spec-staff.md`,
   `spec-admin.md`) and check each acceptance criterion actually holds when
   the app is driven in a browser — this session's verification was build/lint/
   store-logic only, never a rendered click-through. Pay special attention to:
   the §5 live-propagation acceptance tests across all three roles in one
   session, the disclosure rule holding with presenter mode off, and the
   delete-blocked-on-resolved / no-retry-on-failed-verification guards.
2. **Match the class diagram's modules against the actual data flow.** Take
   whatever class/module diagram exists for this project (not part of this
   repo — presumably a separate design artifact) and trace each of its
   modules/entities against `src/store/types.ts` (the real domain model) and
   the action flow in `src/store/useStore.ts`. Flag any diagram entity/
   relationship that doesn't actually correspond to a store type or action
   (or vice versa) so the diagram and the implementation agree before this
   gets treated as "done."
3. Once 1–2 are clean, delete `src/debug/DevHarness.tsx` and its `/__debug`
   route (per the original handoff's step 4 — deferred until all three real
   interfaces existed, which they now do).
4. Decide whether record management (staff) needs real field-editing, and
   whether the admin reason-for-deletion field should become a real persisted
   concept — both were deliberately scoped down this session; revisit only if
   the validation in step 1 surfaces a real requirement for either.
