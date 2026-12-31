# Reclaim system architecture

- **Date:** 31 Dec 2026
- **Status:** Pending verification (authentication is locked: Keycloak, see [ADR-006](adr/006-keycloak-authentication.md))

Summarised from the diagram below.

![Reclaim system architecture](system-architecture.webp)

> **The diagram is out of date and needs redrawing.** Where it differs from this file, follow this file.
>
> | The diagram shows | Correct |
> |---|---|
> | "Keycloak or Clerk (TBD)" | Keycloak. Clerk is rejected ([ADR-006](adr/006-keycloak-authentication.md)) |
> | The auth provider in grey, as a managed third-party service | Keycloak is self-hosted |
> | Only the web app signing in | Both apps sign in through Keycloak |
> | One database | Two databases on one server: `reclaim` and `keycloak` |
> | Web app in React | Next.js |
> | "Locked FYP 2 design, 15 Dec 2026" | Still pending verification |

## Components

| Component | Role |
|---|---|
| Mobile app (React Native) | Claimants: reports, matches, verification |
| Web app (Next.js) | Staff dashboard and admin console |
| FastAPI server | Verifies access tokens, roles and user status, issues presigned upload URLs, runs extraction and suggestions, enqueues new records for matching |
| Matching queue | Holds new records waiting to be matched |
| Worker | Embeds new records, scores them with pgvector, saves matches, generates verification questions, triggers email alerts |
| Model interface | Single entry point to all AI models |
| PostgreSQL + pgvector | `reclaim` database: users, records, matches, questions, embeddings. Separate `keycloak` database for Keycloak |
| S3-compatible storage | Item photos |
| Keycloak (self-hosted) | Login page, passwords, access tokens and roles for both apps |
| Email service | Match and review alerts |

## AI models

| Model | Used for |
|---|---|
| Detector | Cropping the item out of the photo |
| VLM | Extracting attributes |
| LLM | Suggestions and verification questions |
| Embedding | Matching |

## Main flows

1. **Sign-in:** the app sends the user to Keycloak's login page and gets an access token back. It sends the token with each API request, and the API checks the token, the role and the user's status.
2. **Photo upload:** the app gets a presigned URL from the API and uploads straight to S3.
3. **Extraction:** the API reads the photo from S3, then crops it and extracts attributes while staff wait.
4. **Matching:** the API enqueues each new record. The worker embeds it, scores it, saves the matches and sends alerts.
5. **Verification:** the API returns hidden fields only after the claimant passes verification.

## Decisions

- **Photos bypass the API.** Both apps upload directly to S3 with presigned URLs.
- **Only fast-feedback AI work is synchronous.** Cropping, extraction and claimant suggestions run while the user waits. Extraction needs verification; see "Still open".
- **Matching runs in the background** through one queue and a worker. The worker is its own process, separate from the API, with the same code and the `reclaim` database. See [ADR-007](adr/007-separate-worker.md).
- **AI models sit behind one swappable interface,** so a model or provider can change without affecting the rest of the system.
- **One backend application, organised by domain and feature,** so each feature can be built and tested end to end. See [ADR-004](adr/004-backend-code-structure.md). Backend tests sit in a top-level `tests/` folder. See [ADR-008](adr/008-backend-test-location.md).
- **Both apps are organised by feature,** using the backend's domain names. See [ADR-005](adr/005-frontend-code-structure.md).
- **One PostgreSQL server, two databases.** `reclaim` stores both records and embeddings, using pgvector. `keycloak` belongs to Keycloak. Each has its own user, and neither user can connect to the other's database.
- **Hidden fields are protected in the API** through role-based response models, not in the apps.
- **Verification questions are generated once per item** and stored. Each claimant gets one attempt per item.
- **Sign-in uses Keycloak (locked),** self-hosted, not custom-built. Clerk is rejected. The apps and the API never handle passwords. See [ADR-006](adr/006-keycloak-authentication.md).
- **Keycloak holds identity and roles; `reclaim` holds user status.** The API checks status on every request, so a suspension works immediately.
- **Photo storage and email use external services.**

## Still open

- **Detector location:** on the user's device (preferred) or on the server as shown here. To be decided by experiment by 24 Dec 2026; see [ADR-002](adr/002-item-detector-location.md).
- **Extraction timing (needs verification):** while staff wait, or in the background if the chosen VLM is too slow. To be decided by 24 Dec 2026; see [ADR-003](adr/003-extraction-timing.md).
- **University identifier at registration:** how sign-up captures the student or employee ID that FR-13 requires.
- **AI models:** specific models not chosen.
- **Queue technology:** not chosen.
- **Email service:** not chosen.
- **Verification pass threshold:** how many mistakes to allow for each number of questions.
- **Hosting:** a privacy-focused provider, or open models on a rented GPU VPS.
