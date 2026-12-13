# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

Reclaim is one product delivered as **two separate apps**:

| App | Users | Platform | Framework | Folder |
|---|---|---|---|---|
| Claimant app | Claimants | Mobile, iOS + Android (adapting per OS) | React Native | `fyp2-claimant/` |
| Staff & admin dashboard | Staff officers, administrator | Desktop web | Next.js | `fyp2-staff-admin/` |

`adaptive` above applies to the claimant app. The staff & admin dashboard is `web`. Both apps share one backend, one terminology and one product identity.

## Users

- **Claimant (primary).** MMU Cyberjaya students and staff who have lost something on campus. They are usually on a phone, often stressed, and want to know quickly whether their item has turned up. When claimant and staff needs conflict, the claimant wins by default.
- **Staff officer.** Security Department officers who register found items (photo mandatory), review AI-extracted attributes and ranked matches, and approve or reject every handover. This is repeated daily desk work.
- **Administrator.** A single oversight account that creates staff accounts, suspends or bans users, and deletes active reports.
- **Evaluators.** The FYP supervisor and examiners judge the system through the FYP2 demo and report, alongside students and staff who use or test it.

## Product Purpose

Reclaim is a campus lost-and-found system for MMU Cyberjaya. It joins two streams: found-item records logged by Security staff, and lost-item reports filed by claimants. A vision-language model extracts structured attributes from each found-item photo. Semantic matching then ranks likely pairings against claimants' text descriptions. Before a claimant sees a found item's photo or identifying details, they must pass an attribute-based verification session. Staff keep final authority over every handover.

Success means a claimant is reunited with their item with little effort, false claims are deterred, and staff spend less time on manual searching. For FYP2 it also means the system is shown working end to end and is measured against a self-collected evaluation set (Ch6).

## Positioning

Ownership is proven, not asserted. A found item's photo, colour, brand and distinctive features stay hidden until the claimant answers verification questions generated from those hidden attributes. Matching is text-to-text: the VLM turns photos into attributes, and lost-item descriptions are matched against those attributes. No image-to-image matching is used. The privacy-preserving claim flow is the core mechanism, not a feature on top of a listing board.

## Operating Context

- The claimant files a lost-item report on a phone, browses found items (type and location only), receives a ranked match list, completes a verification session, follows a status tracker, then collects the item in person.
- The staff officer works at a desk with a found item in hand: photograph it, review and edit the VLM-extracted fields, check ranked matches, and work through the handover queue. Direct release (skipping verification) is a staff-only action.
- Claimants and staff get email notifications (probable match found; case awaiting review).
- Status tracker stages: filed → matched → verified → approved, plus a separate "collected" indicator once the handover is recorded.

## Capabilities and Constraints

- **Terminology (exact, no synonyms):** claimant, staff officer, administrator, lost-item report, found-item record, ranked match list, match confidence, verification session, verification questions, recovery case, handover queue, direct release, status tracker.
- **Disclosure rule:** a found item's photo, colour, brand and distinctive features are never shown to a claimant before verification passes. Only item type and found location are visible. Verification questions only test hidden attributes, never item type or location.
- **VLM output:** structured fields (type, colour, brand), a general description, and a list of distinctive features. Staff review and edit all of them before the record is finalised. All of them feed matching, and distinctive features also drive verification questions.
- **Smart suggestions (FR-3)** for claimants who have no photo.
- **Stack (planned):** PostgreSQL + pgvector, FastAPI backend, React Native claimant app (`fyp2-claimant/`), Next.js staff & admin dashboard (`fyp2-staff-admin/`).
- **Undecided:** the VLM model, the embedding model (SBERT or Qwen3 Embedding), hosting, the attribute schema (item_type list, colour palette, VLM JSON contract), whether there is a live campus pilot, and the FYP2 presentation date.
- **No numeric speed targets.** Response time is measured and reported, not designed against a target.
- **Deadline:** FYP2 final report due 15 Feb 2027.

## Brand Commitments

- The name **Reclaim** is fixed, along with the terminology above.
- The FYP1 visual identity (Figma Make indigo tokens, DM Sans, Instrument Serif wordmark) is **not binding**. It is evidence only, and FYP2 may choose a new direction. There is no MMU branding requirement.
- UI copy is in English only.

## Evidence on Hand

- `fyp1-demo/`: the frontend-only FYP1 prototype with scripted AI, plus its specs in `fyp1-demo/docs/spec-*.md` (flows as acceptance criteria).
- `fyp1-demo/docs/design/screens/`: screenshots of the FYP1 Figma Make screens (claimant, staff, admin, login).
- FYP1 interim report (submitted July 2026) at `C:\Users\Moham\Documents\fyp1-report\Template\paper.qmd`. Read only.
- **Not yet available:** the evaluation dataset (found-item photos, ground-truth attributes, realistic lost-item descriptions), user testimonials and real usage data. Do not invent any of these.

## Product Principles

1. **Claimant first.** Reduce effort and anxiety for the person who lost something; staff efficiency comes second when the two conflict.
2. **Proof before disclosure.** Never weaken the hidden-attribute gate for convenience. Every claimant-facing view respects it.
3. **Humans decide.** AI extracts and ranks; staff review, edit and approve. Show the AI's output as editable suggestions, not verdicts.
4. **Simple over clever.** There is no formal accessibility mandate, but plain language, clear status and simple flows come before extra features.
5. **Honest system.** Show real states (searching, matched, verified, approved, collected) and real confidence. Never fake certainty.

## Accessibility & Inclusion

No formal standard (such as WCAG) is required. Accessibility and simplicity should still be improved as good UX practice: readable contrast, clear labels and plain-English copy, for a stressed claimant using one hand on a phone.
