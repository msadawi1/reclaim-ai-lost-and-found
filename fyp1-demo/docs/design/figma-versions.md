# Figma screen sources — status

## The limitation

`CLAUDE.md` says the Make file `KXrfuTg3sqEgw43JAQL3EM` holds 11 versions, each a different screen. The Figma MCP **cannot read version history** — no tool takes a version id, and `get_design_context` returns only the file's current state. `get_metadata` / `get_variable_defs` / `get_screenshot` are unsupported on `/make/` URLs entirely.

The current version contains **only the signup screen** (`src/app/App.tsx`), which `spec-general.md` §4 says to bypass anyway. Its visual conventions are already captured in `DESIGN-BASELINE.md`. Every other screen is unreachable via MCP.

**Do not re-attempt to pull screens from Figma. It does not work.**

## Decision (2026-07-11)

The user supplies **screenshots of each version** into `docs/design/screens/`. Agents build screens from those screenshots + the token baseline in `DESIGN-BASELINE.md`.

Palette decision: **Figma indigo wins** over the "MMU blue" wording in `spec-general.md` §9. Use `theme.css` as-is; do not remap `--primary`.

## Rules for building from screenshots

- Layout, hierarchy, and copy come from the screenshot. Colour, type, radius, spacing, and components come from `DESIGN-BASELINE.md` — **never eyedrop colours out of a screenshot.**
- If a screenshot is missing for a screen the specs require, **stop and ask.** Do not invent the layout.
- If a screenshot shows a feature/field not in the specs, **stop and ask** — specs and screenshots may disagree, and `CLAUDE.md` forbids guessing.

## Screens needed

- Homepage / role selector
- Claimant: report a lost item, browse found items, ranked match list, verification session, status tracker
- Staff: found-item registration, ranked review, direct release, handover queue
- Admin: create staff, suspend/ban user, delete report
