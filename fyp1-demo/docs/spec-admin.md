# Reclaim Prototype — Admin Interface

Read `spec-general.md` first. This is a **full-width desktop web console**, **separate from the staff dashboard**. All screens exist in Figma — pull them via Figma MCP and build to match. There is exactly **one administrator** account with oversight privileges, distinct from staff duties.

Below are **acceptance criteria**: what the demo must visibly do. Implementation is free.

## What the admin can do
Three independent actions: create staff-officer accounts, suspend or ban any user, and delete active reports.

## Screens & flows

### Login — bypassed
Same web login as staff (bypassed). The Homepage drops the user straight into the admin console. Never block entry.

### Create staff account
Acceptance criteria:
- Admin enters the new staff member's details; the console **creates the staff account and issues its login credentials**.
- The new staff officer becomes a real user in the shared store (so it exists system-wide).
- Staff officers **cannot self-register** — accounts exist only via this admin action.

### Suspend / ban a user
Acceptance criteria:
- Admin selects any user (claimant or staff) and confirms **suspend** or **ban**.
- The action **revokes that user's access** and updates their status.
- The status change **propagates across the app** (general spec §5) — wherever that user's status is shown, it reflects the new state.

### Delete report — blocked when resolved
Acceptance criteria:
- Admin selects a report to delete.
- If the report is **already resolved**, the console **blocks the deletion and shows an explicit message** stating why (resolved cases are retained for record-keeping).
- If the report is **active/unresolved**, it is deleted and removed from the shared store (so it disappears from the other interfaces too).

## Key rules
- Exactly one administrator account; no further admin accounts can be created.
- The admin console is **separate** from the staff dashboard — admin powers are disjoint from staff duties.
- Resolved reports are never deletable; active reports are.
