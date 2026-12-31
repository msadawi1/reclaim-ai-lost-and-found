# ADR-004: Organise the backend by domain and feature

- **Status:** Accepted (test location changed by [ADR-008](008-backend-test-location.md))
- **Date:** 23 Dec 2026

## Context

The backend was organised by layer: all routers together, all services together, and so on. Building one feature meant opening many files unrelated to each other, and development went layer by layer instead of finishing one feature at a time.

Options considered:

- **By layer:** the existing structure.
- **By audience:** separate claimant and staff directories, plus a shared one.
- **By feature:** everything a feature needs in one place.

## Decision

Organise `backend/app/` by domain, with a folder per feature inside each domain. The domains are `accounts`, `found_items`, `lost_reports`, `matching` and `claims`. The features are listed in [features.md](../../domain/features.md).

- Development goes end to end: one feature is finished completely, then tested on the backend and the frontend.
- Everything specific to a feature is in its own folder, including its tests.
- Features in a domain share the same tables, so models and database queries stay at the domain level.
- Code used by several domains goes in `shared/`.

It remains one FastAPI application. The layers still apply, as files inside each feature.

## Consequences

- One feature can be built, tested and shown without waiting for the others.
- Claimants and staff are no longer separated by directory. Features used by both need separate routers and schemas, so hidden fields don't reach claimants.
- Domains depend on each other: matching needs found items and lost reports, and claims need matches. They may call each other's services, but not their repositories or models.
- There are more folders, so each one is created only when its feature is built.
