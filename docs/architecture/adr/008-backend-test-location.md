# ADR-008: Keep backend tests in a top-level folder

- **Status:** Proposed
- **Date:** 31 Dec 2026

Changes one point of [ADR-004](004-backend-code-structure.md): where tests live. The rest of ADR-004 stands.

## Context

ADR-004 put each feature's tests inside its own folder. The backend was then set up with a top-level `tests/` folder, which the backend README describes.

## Decision

Keep backend tests in `backend/tests/`, with one folder per domain and one file per feature, for example `tests/found_items/test_register.py`.

This keeps the number of files and the nesting low.

## Consequences

- Feature folders hold only application code.
- A feature's code and its tests are in two places, so moving or removing a feature means changing both.
