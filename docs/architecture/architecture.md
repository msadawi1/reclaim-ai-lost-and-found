# Reclaim system architecture

- **Date:** 23 Dec 2026
- **Status:** Pending verification

Summarised from the diagram below.

![Reclaim system architecture](system-architecture.webp)

## Components

| Component | Role |
|---|---|
| Mobile app (React Native) | Claimants: reports, matches, verification |
| Web app (Next.js) | Staff dashboard and admin console |
| FastAPI server | Verifies auth tokens, issues presigned upload URLs, runs extraction and suggestions, enqueues new records for matching |
| Matching queue | Holds new records waiting to be matched |
| Worker | Embeds new records, scores them with pgvector, saves matches, generates verification questions, triggers email alerts |
| Model interface | Single entry point to all AI models |
| PostgreSQL + pgvector | Records, matches, questions, embeddings |
| S3-compatible storage | Item photos |
| Keycloak (self-hosted) | Sign-in and roles for all apps |
| Email service | Match and review alerts |

## AI models

| Model | Used for |
|---|---|
| Detector | Cropping the item out of the photo |
| VLM | Extracting attributes |
| LLM | Suggestions and verification questions |
| Embedding | Matching |

## Main flows

1. **Photo upload:** the app gets a presigned URL from the API and uploads straight to S3.
2. **Extraction:** the API reads the photo from S3, then crops it and extracts attributes while staff wait.
3. **Matching:** the API enqueues each new record. The worker embeds it, scores it, saves the matches and sends alerts.
4. **Verification:** the API returns hidden fields only after the claimant passes verification.

## Decisions

- **Photos bypass the API.** Both apps upload directly to S3 with presigned URLs.
- **Only fast-feedback AI work is synchronous.** Cropping, extraction and claimant suggestions run while the user waits. Extraction needs verification; see "Still open".
- **Matching runs in the background** through one queue and a worker.
- **AI models sit behind one swappable interface,** so a model or provider can change without affecting the rest of the system.
- **One backend application, organised by domain and feature,** so each feature can be built and tested end to end. See [ADR-004](adr/004-backend-code-structure.md).
- **Both apps are organised by feature,** using the backend's domain names. See [ADR-005](adr/005-frontend-code-structure.md).
- **One database.** PostgreSQL with pgvector stores both records and embeddings.
- **Hidden fields are protected in the API** through role-based response models, not in the apps.
- **Verification questions are generated once per item** and stored. Each claimant gets one attempt per item.
- **Sign-in uses Keycloak,** self-hosted, not custom-built.
- **Photo storage and email use external services.**

## Still open

- **Detector location:** on the user's device (preferred) or on the server as shown here. To be decided by experiment by 24 Dec 2026; see [ADR-002](adr/002-item-detector-location.md).
- **Extraction timing (needs verification):** while staff wait, or in the background if the chosen VLM is too slow. To be decided by 24 Dec 2026; see [ADR-003](adr/003-extraction-timing.md).
- **Separate worker (not verified yet):** tentatively its own process; depends on the models chosen. See [ADR-001](adr/001-baseline-architecture.md).
- **AI models:** specific models not chosen.
- **Queue technology:** not chosen.
- **Email service:** not chosen.
- **Verification pass threshold:** how many mistakes to allow for each number of questions.
- **Hosting:** a privacy-focused provider, or open models on a rented GPU VPS.
