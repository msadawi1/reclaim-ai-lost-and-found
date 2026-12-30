# ADR-006: Keycloak authentication

- **Status:** Accepted
- **Date:** 29 Dec 2026

Confirms the choice of Keycloak in [ADR-001](001-baseline-architecture.md), section 13, and records how it fits into the system.

## Context

The system needs sign-in for three roles across a mobile app and a web app. ADR-001 proposed Keycloak over Clerk, but the architecture diagram still showed the provider as undecided, and how the apps, the API and the database work with it was not recorded.

Two FYP1 requirements shape the design:

- Claimants register themselves, while staff accounts are created by the administrator (FR-13, FR-15).
- Suspending or banning a user must revoke their access (FR-16).

## Decision

Use self-hosted Keycloak for authentication and role-based authorization in both apps. This is locked; Clerk is rejected.

Why Keycloak:

- **No need to design authentication and authorization from scratch:** Keycloak provides both ready-made. It only has to be configured and connected to the system, so the work can focus on Reclaim's core.
- **Open source and self-hosted:** this is the main difference from Clerk, which is also ready-made but is a hosted service that stores user data with a third party. With Keycloak, user data stays in-house.
- **Safer credentials:** a proven server handles credentials more safely than custom code.
- **Enterprise experience:** many companies use Keycloak, so working with it is a career advantage.

Keycloak provides the roles, but the API still enforces them. Rules tied to specific records, such as whether a claimant has passed verification for an item, stay in the backend.

How it fits in:

- **Sign-in:** users sign in on Keycloak's login page. The apps and the API never handle passwords.
- **Clients:** one `reclaim` realm with two clients. The web app is a confidential client (secret and PKCE). The mobile app is a public client (PKCE only), because an installed app can't keep a secret.
- **Roles:** the realm roles are `claimant`, `staff` and `admin`. New accounts get `claimant` by default.
- **Staff accounts:** the backend creates them through Keycloak's Admin API, adding `staff` and removing `claimant`, so staff can't approve their own claims.
- **User records:** the `users` table in the `reclaim` database links to Keycloak through `keycloak_id`, which equals the token's `sub`.
- **API checks:** on every request, FastAPI checks the access token, the role and the user's `status`. Checking `status` in our own database makes a suspension work immediately, without waiting for the token to expire.
- **Storage:** Keycloak has its own database and database user on the same PostgreSQL server. Neither application can connect to the other's database.

## Consequences

- No password storage or login logic has to be written in either app or the API.
- User data lives in two places. Creating a staff account writes to both, so a failure halfway must be handled.
- A role change reaches the API only when the user gets a new token. A `status` change is immediate.
- Keycloak is another server to secure and keep running. If it is down, nobody can sign in. If PostgreSQL is down, both Keycloak and the API stop working.
- The backend needs credentials for the Admin API, which must be kept secret and limited to managing users.
- The local setup runs Keycloak in development mode (`start-dev`). Deployment needs production mode with HTTPS and a fixed hostname.

Follow-up work:

- Decide how registration captures the university identifier that FR-13 requires.
- Redraw the architecture diagram, which still shows "Keycloak or Clerk (TBD)".
