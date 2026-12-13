# Reclaim Prototype — Claimant Interface

Read `spec-general.md` first. This is the **mobile-sized web view** (fixed frame). All screens exist in Figma — pull them via Figma MCP and build to match. The **claimant** is the item owner who reports a loss and recovers an item.

Below are **acceptance criteria**: what the demo must visibly do. Implementation is free.

## What the claimant can do
Report a lost item, browse found items, see ranked matches for their report, verify ownership to unlock a match, track each report's status, and receive in-app match notifications.

## Screens & flows

### Login / registration — bypassed
Design has a mobile login (email or student ID + password, forgot-password link) and registration (email + student ID + password). Prototype **skips** them — the Homepage drops the user straight into the claimant home. Show the screens only if they aid the visual; never block. Treat the claimant as one fixed seeded identity so reports are attributed consistently.

### Home screen
- Shows the claimant's active **lost-item report(s)** with a **status tracker** (filed → searching → matched → resolved).
- Shows a **match notification** when the (scripted) engine finds a candidate.
- Navigates to: report details, ranked match list (via the notification), the reporting flow, and manual browsing.

### Lost-item reporting — one uninterrupted flow
Acceptance criteria:
- Claimant opens the report form and fills item fields: **item type, colour, brand, location, time**, plus distinctive details.
- **With a photo:** fields pre-fill from scripted attributes; claimant can edit any field.
- **Without a photo:** claimant fills fields manually **and** the interface shows **smart suggestions** prompting for distinctive attributes (e.g. for a phone: "What is the phone's background image?"). Prompts are templated per item type.
- A **review step** shows every field back — pre-filled or typed — to confirm or correct before submitting.
- On submit, the claimant immediately gets a **report ID** and confirmation that the found-items log is being searched. The screen is **not blocked** during matching (instant in the prototype).
- The new report appears in the shared store as **searching** and is immediately visible to Staff and Admin.

### Manual browsing (found-items log)
- Lists found items showing **item type and found location only**. No photo, colour, brand, distinctive attributes, or owner info (disclosure rule, general spec §11).

### Report details & ranked match list
- Opening a report shows its fields and status tracker.
- Opening a match notification shows the **ranked match list**: each candidate shows **item type, found location, and match confidence** only. Photo and distinctive details stay hidden.

### Verification session
Triggered when the claimant **selects a candidate** from the ranked list. Acceptance criteria:
- Selecting a candidate opens a **verification session** with the item's scripted questions (**≥3**), answered **one at a time**.
- **Fail:** session ends, details stay hidden, and **that match is closed** to the claimant — no retry on the same pairing.
- **Pass:** the interface **releases the full description, photograph, and collection details**.
- On the released-details screen the claimant **confirms or denies** ownership:
  - **Confirm →** the case moves to **awaiting staff review** and must appear in the Staff **handover queue** (shared store).
  - **Deny →** the claim is withdrawn; flow ends.

### Notifications (in-app)
- Claimant is notified in-app when a probable match is found (scripted trigger) — surfaced on Home.
- Later staff decisions surface to the claimant in-app: **item ready for collection** on approval, or **rejection outcome**. No email.

## Disclosure rules (enforce strictly)
- Pre-verification: claimant sees **only item type and found location** of any found item.
- Photo, colour, brand, and distinctive attributes release **only after** the verification session passes.
- A failed verification permanently closes that match to the claimant.
