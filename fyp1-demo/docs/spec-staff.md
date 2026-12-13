# Reclaim Prototype — Staff Interface

Read `spec-general.md` first. This is a **full-width desktop web dashboard**. All screens exist in Figma — pull them via Figma MCP and build to match. **Staff** is a Security Department officer who runs the found-item counter.

Below are **acceptance criteria**: what the demo must visibly do. Implementation is free.

## What staff can do
Register found items (photo mandatory), see a ranked list of probable lost-item reports for each found item, release a match's details directly, review completed verifications in a handover queue, approve or reject handovers, and manage/search all records.

## Screens & flows

### Login — bypassed
Design has a web login (same credential structure as claimant, adapted for browser). Prototype **skips** it — the Homepage drops the user straight into the staff dashboard. Never block entry.

### Found-item registration — photo mandatory
Acceptance criteria:
- Officer opens the registration form and enters intake fields: **item type, colour, brand, location, time**, plus distinctive details.
- **A photo is mandatory.** If the officer tries to submit without one, the form **rejects it and states a photo is required** — this is the key difference from the claimant flow (where photo is optional).
- Once a photo is attached, fields **pre-fill from scripted attributes** (faked extraction). Officer can edit any field.
- A **review-before-submit** step shows the generated fields alongside the photo. Officer confirms.
- On submit, the record is stored (visible to Claimant and Admin) and the officer gets an immediate confirmation. Matching against existing lost-item reports runs in the background (scripted, instant).

### Ranked-list review & direct release
Acceptance criteria:
- For any found item the officer registered, they can open its **ranked list of probable lost-item reports** (scripted matches with confidence).
- If a match is already obvious, the officer can **directly release** the found item's photo and distinctive details to that claimant — **bypassing claimant verification**.
- On direct release, the claimant is notified in-app that details are ready to review, and the case enters the **handover queue** (as a direct release) awaiting the officer's final decision.
- If nothing is obvious, the list stays available for later; any eventual match runs through the normal claimant verification flow instead.

### Handover queue (review & decide)
Acceptance criteria:
- Every case awaiting a decision appears here — whether reached through **direct release** or through a **claimant completing verification**.
- For each case, the officer sees the **claimant's lost-item report side by side with the found-item record and the verification Q&A outcome**.
- Officer **approves** or **rejects** the handover:
  - **Approve →** claimant notified in-app that the item is ready for collection. After the in-person handover, the officer **records the handover and closes the case** (report becomes resolved).
  - **Reject →** claimant notified in-app of the rejection outcome.
- Staff retain final authority — no item is considered handed over without staff approval.

### Record management
Acceptance criteria:
- Officer can **search, view, update, and manage all item records** (found and lost) from the dashboard — this replaces the paper logbook.
- Each record shows its **current status** at all times (searching / matched / resolved).

## Notifications (in-app)
- Staff are notified in-app when a case awaits review (a claimant completed verification). No email.

## Key rules
- Photo mandatory on found-item registration; claimant reporting is photo-optional.
- Direct release is a staff-only shortcut that skips claimant verification but still ends in the handover queue for an approve/reject decision.
- Staff hold final authority over every handover and case closure.
