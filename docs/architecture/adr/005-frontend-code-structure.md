# ADR-005: Organise both apps by feature

- **Status:** Accepted
- **Date:** 23 Dec 2026

## Context

The mobile app was organised by file type: components, hooks, data and helpers each had their own folder, so the code for one feature was spread across several places. The web app does not exist yet. The two apps should have a similar structure.

Options considered:

- **By file type:** the existing mobile structure.
- **By feature:** each feature keeps its own components, hooks, API calls and schemas, with a shared folder for what features have in common.
- **A shared package for both apps:** not needed for now.

## Decision

Use the same three folders in `src/` in both apps:

- `app/`: routes and layouts.
- `features/`: grouped by the same domains as the backend. Each feature has its own components, hooks, API calls, schemas and helpers.
- `shared/`: only what more than one feature uses, plus basic building blocks such as the theme.

Imports go one way: `app → features → shared`. Features don't import from each other, and other code imports only from a feature's `index.ts`.

## Consequences

- The backend and both apps use the same domain and feature names.
- A feature's code is easy to find, change or remove in one place.
- Pages that need several features have to combine them in the route file, so the mobile home route holds more than routing.
- Nothing enforces the import rules yet, so they depend on review.
- Code needed by both apps is copied until there is enough of it to justify a shared package.
