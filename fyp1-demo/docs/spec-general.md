# Reclaim Prototype — General Specification

## 1. What Reclaim is

Reclaim is a lost-and-found system for a university campus (MMU Cyberjaya). It connects two streams: **found items** logged by Security Department staff, and **lost-item reports** filed by claimants. A matching engine ranks likely pairings. Before a found item's photo and distinctive details are shown to a claimant, the claimant must pass an **attribute-based verification session** — questions about the item derived from its hidden details. This deters false claims: the photo and identifying attributes stay hidden until ownership is demonstrated. Staff keep final authority over every handover.

Three roles:

- **Claimant** — reports lost items, browses found items, tracks status, verifies ownership to claim a match.
- **Staff** (Security Department officer) — registers found items with a mandatory photo, reviews ranked matches, releases details, approves/rejects handovers.
- **Admin** — single oversight account: creates staff accounts, suspends/bans users, deletes active reports.

## 2. What you are building

A **frontend-only presentation prototype**. No backend, no database, no network, no real AI. Purpose: demonstrate the **idea and the flows** in a live presentation. This is not production code and the code itself won't be reviewed — success is judged purely by whether the demo behaves per the acceptance criteria in these specs. You have full freedom over implementation, structure, and libraries. Everything the real system would compute on a server is **faked with hardcoded, scripted data** (§6).

## 3. Tech target

- **One React web app** covering all three roles, with client-side routing and one shared in-memory data store.
- **Claimant** renders in a **mobile-sized frame** (fixed ~390×844, centred). Not responsive by design — the presenter sizes the window to it.
- **Staff** and **Admin** are **full-width desktop web** and must work at normal desktop widths.
- No auth server, no persistence, no external services.

## 4. Entry & navigation

- App opens on a **Homepage / role selector**: **Claimant**, **Staff**, **Admin**.
- Selecting a role goes **straight into that interface**. Login/registration screens from the design are **bypassed** — no credentials needed. If a login screen shows for visual completeness, any input proceeds; never block entry.
- Returning to the Homepage to switch roles **must not reset data** — data made in one role stays visible in the others.

## 5. Shared data — the core rule

**All three interfaces share one in-memory data store.** Most important behaviour in the whole prototype.

- **In-memory only.** Resets to seed data on page refresh. No persistence.
- **Changes propagate across roles live (no refresh).** Acceptance criteria:
  - Submit a lost-item report as **Claimant** → switch to **Staff** → the report appears in the staff records and can surface in ranked matches.
  - Register a found item as **Staff** → it becomes browsable/matchable as **Claimant**.
  - Suspend a user as **Admin** → that user's status changes wherever it is shown.

## 6. Faking the AI and backend (scripted-per-seed)

The real system uses a vision-language model, semantic matching, generated questions, and email. The prototype fakes all of it with **scripted data attached to each seed item**:

- **Photo → attributes:** no image analysis. A photo "attached" to a **seed** item pre-fills fields from that item's scripted attributes. A **user-uploaded** photo on a new item pre-fills generic plausible placeholders.
- **Matching / ranked list:** each seed item carries **scripted matches with fixed confidence scores**. Show those as the ranked list. New user-submitted records may show a scripted or empty match set — no real similarity computed.
- **Verification questions:** each found item carries **pre-written questions with expected answers** (at least **3** per session). Compare the claimant's answers to the scripted answers to decide pass/fail.
- **Notifications:** no email — show **in-app** (claimant home; staff dashboard badge/queue). Triggers: claimant notified when a probable match is found; staff notified when a case awaits review.
- **Latency:** instant, or a short fake spinner.

## 7. Consistent terminology

Use these exact names across all UI copy and specs (no synonyms):

- **Claimant**, **Staff officer**, **Administrator**
- **Lost-item report** (filed by a claimant)
- **Found-item record** (registered by staff)
- **Ranked match list** — candidate found items shown to a claimant
- **Match confidence** — the score on a candidate
- **Verification session** — the ownership Q&A a claimant completes; made of **verification questions**
- **Recovery case** — one tracked attempt to reunite a matched pairing
- **Handover queue** — staff list of cases awaiting an approve/reject decision
- **Direct release** — staff releasing a match's details without claimant verification
- **Status tracker** — claimant-facing progress of a report, 4 visible stages (filed → matched → verified → approved). The current stage shows checked/done; the next stage shows pending. **Matched** means a candidate found item has been paired to the report (scripted match confidence is always ≥50%, per the confidence formula — a pairing below that threshold is never surfaced as a match). **Verified** means the claimant completed verification and it passed (skipped for a staff direct release, which bypasses verification entirely). **Approved** means staff approved the handover and the item is waiting for the claimant to collect it in person. Two real report statuses are **not** tracker stages: **searching** is continuous, not a discrete completed milestone, so it's implied by "Matched" sitting pending rather than getting its own node; **resolved** (fires once staff records the completed in-person handover; blocks deletion) isn't relevant progress information for the claimant, so it's surfaced as a separate "collected" indicator instead.

## 8. Seed data

Generate plausible campus items (phones, laptops, water bottles, keys, headphones, ID cards…). Seed enough that **all three dashboards are non-empty and interlinked on load**, covering every situation the demo needs to show:

- Found-item records that are still searching, already matched, and resolved.
- Lost-item reports in the same range, with **at least one linked to a found item** so the claimant sees a ranked match with confidence and the staff sees the same pairing.
- At least one **recovery case awaiting staff review** so the handover queue is populated on load.
- At least one **verification session** (≥3 scripted questions/answers) wired to a matched found item.
- Users: several claimants (≥1 suspended, ≥1 active), ≥1 staff officer, exactly one administrator.
- At least one **resolved** report (to demonstrate "cannot delete resolved") and at least one deletable **active** report.

## 9. Theme

- Follow **MMU's blue-based brand identity**. Pull exact colours, type, spacing, and components from Figma (§10). Do not invent a separate palette. Keep the three interfaces visually consistent as one product.

## 10. Figma integration — mandatory

The interfaces are **already designed (and partially functional) in Figma Make**. Do **not** redesign from scratch. Connect via the **Figma MCP** and pull the real design (layout, components, colours, copy) for every screen.

- **Figma Make file (all three roles):** `https://www.figma.com/make/KXrfuTg3sqEgw43JAQL3EM/`
- Use Figma MCP tools to read design context, screenshots, metadata, and variables per screen. Match built components to the Figma source.
- Your job: **expand and integrate** the existing Figma screens into a working, routed, data-connected app — not reinvent the UI.

## 11. Disclosure rule (applies across roles)

Before a claimant passes verification, a found item's **photograph, colour, brand, and distinctive attributes must never be exposed to that claimant** — not in the ranked match list, not in browsing. Only **item type** and **found location** may be shown pre-verification. Enforce in every claimant-facing view.

## 12. Non-goals

- No real computer vision, embeddings, semantic matching, or LLM calls.
- No backend, API, database, or auth server.
- No email/push (in-app notifications only).
- No persistence across refresh.
- No full responsiveness for the claimant view.
- No multi-campus features or analytics.

## 13. The other specs

`spec-claimant.md`, `spec-staff.md`, `spec-admin.md` give each interface's flows as acceptance criteria. All assume the rules here. On conflict, this general spec wins for prototype scope.
