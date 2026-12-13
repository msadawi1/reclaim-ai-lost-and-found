# Reclaim Prototype — Agent Context

You are building a **frontend-only presentation prototype** of Reclaim, a campus lost-and-found system. This file is your entry point. Read the specs below before writing anything.

## Read these first (in order)

1. **`spec-general.md`** — system idea, tech target, the shared-data rule, how to fake the AI/backend, terminology, seed data, theme, Figma integration, disclosure rule, non-goals. **Everything else assumes these rules.**
2. **`spec-claimant.md`** — mobile-sized claimant interface (report, browse, matches, verification, status).
3. **`spec-staff.md`** — desktop staff dashboard (found-item registration, ranked review, direct release, handover queue).
4. **`spec-admin.md`** — desktop admin console (create staff, suspend/ban, delete report).
5. **`docs/design/DESIGN-BASELINE.md`** — the design system already pulled from Figma: tokens, fonts, component kit, dependencies, visual conventions. Use it instead of re-querying Figma for styling. Screen layouts are a separate, unresolved problem — see `docs/design/figma-versions.md`.

The specs are written as **acceptance criteria** — what the demo must visibly do. The code itself won't be reviewed; success is judged by whether the running prototype behaves as specified. Implementation choices are yours.

## Hard rules

- **Do not invent features, flows, screens, fields, or behaviour** not stated in the specs. If something is missing or ambiguous, **stop and ask** — do not guess or fill gaps with assumptions.
- **Reuse existing npm packages instead of building from scratch.** For routing, state management, forms, UI components, icons, etc., pull a well-maintained package rather than hand-rolling. Don't reimplement anything a mature library already does.
- **No backend, no real AI, no persistence.** One React web app, one shared in-memory store, scripted/hardcoded fake data. See `spec-general.md` §2, §5, §6.
- **Keep terminology exact** (`spec-general.md` §7): claimant, staff officer, administrator, lost-item report, found-item record, ranked match list, verification session, recovery case, handover queue, direct release, status tracker.
- **Enforce the disclosure rule everywhere** (`spec-general.md` §11): a found item's photo, colour, brand, and distinctive attributes stay hidden from a claimant until they pass verification.

## Figma — the design source

The interfaces are **already designed in Figma Make**. Do **not** redesign from scratch — pull the real design (layout, components, colours, copy) via the **Figma MCP** and build to match.

**File:** `https://www.figma.com/make/KXrfuTg3sqEgw43JAQL3EM/`

**Important — the file has 11 versions.** Each version is a separate interface/screen that was created or edited, not iterations of one screen. For example, version 2 might hold the claimant submission flow, version 3 the staff interface, and so on. To find a given screen you must **look across the version history**, not only the latest version. Before building each screen, identify which version contains it via the Figma MCP, and match your component to that version's design. If you can't locate a screen referenced in the specs, ask which version holds it rather than inventing one.

## Definition of done

- Homepage role selector → each of the three interfaces reachable, login bypassed.
- Shared in-memory store: data created in one role shows up live in the others (see the acceptance tests in `spec-general.md` §5).
- Seed data covers every state so all three dashboards are non-empty and interlinked on load (`spec-general.md` §8).
- Every screen matches its Figma source; MMU blue-based theme throughout.
- All per-role acceptance criteria in the three role specs pass.
