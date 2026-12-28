# Reclaim roadmap

- **Date:** 23 Dec 2026
- **Feature numbers (F1–F15):** from [`docs/domain/features.md`](docs/domain/features.md)

Features are built one at a time. A feature is done when its backend, UI and tests work together.

A feature's **level** is how deep its dependencies go: level 0 needs no other feature, and each later level needs at least one feature from the level before it.

## Dependency diagram

An arrow means "is needed by". Purple features are the core flow.

```mermaid
flowchart TD
    subgraph L0["Level 0: Keycloak"]
        F1["F1 Sign up and sign in"]
    end

    subgraph L1["Level 1: S3 storage, Keycloak admin API"]
        F3["F3 Register a found item"]
        F7["F7 Submit a lost report"]
        F2["F2 Manage users"]
    end

    subgraph L2["Level 2: embedding model, pgvector, queue, worker, detector, VLM, LLM"]
        F11["F11 Rank matches"]
        F4["F4 Extract details from a photo"]
        F8["F8 Smart suggestions"]
        F6["F6 Browse found items"]
        F5["F5 Manage item records"]
        F9["F9 Track my reports"]
        F10["F10 Delete a report"]
    end

    subgraph L3["Level 3: LLM, email service"]
        F13["F13 Verify ownership"]
        F12["F12 Match email alerts"]
        F15["F15 Direct release by staff"]
    end

    subgraph L4["Level 4: email service"]
        F14["F14 Review and hand over"]
    end

    F1 --> F3
    F1 --> F7
    F1 --> F2
    F3 --> F11
    F7 --> F11
    F3 --> F4
    F3 --> F6
    F3 --> F5
    F7 --> F5
    F7 --> F8
    F7 --> F9
    F7 --> F10
    F11 --> F13
    F11 --> F12
    F11 --> F15
    F13 --> F14

    classDef core fill:#6d28d9,stroke:#4c1d95,color:#ffffff
    class F1,F3,F7,F11,F4,F13,F14 core
```

## Dependencies and technologies by level

PostgreSQL, SQLAlchemy and Alembic are used from level 0 onwards.

| Level | Feature | Depends on | Technology it needs |
|---|---|---|---|
| **0** | F1 Sign up and sign in | None | Keycloak |
| **1** | F3 Register a found item | F1 | S3-compatible storage |
| | F7 Submit a lost report (text only) | F1 | None |
| | F2 Manage users | F1 | Keycloak admin API |
| **2** | F11 Rank matches | F3, F7 | Embedding model, pgvector, queue, worker |
| | F4 Extract details from a photo | F3 | Detector, VLM |
| | F8 Smart suggestions | F7 | LLM |
| | F6 Browse found items | F3 | None |
| | F5 Manage item records | F3, F7 | None |
| | F9 Track my reports | F7 | None |
| | F10 Delete a report | F7 | None |
| **3** | F13 Verify ownership | F11 | LLM |
| | F12 Match email alerts | F11 | Email service |
| | F15 Direct release by staff | F11 | None |
| **4** | F14 Review and hand over | F13 | Email service |

### Partial dependencies

These don't block a feature from starting, but part of it has to wait.

- **F7, optional photo:** needs S3 storage from F3 and extraction from F4. Add it after F4.
- **F9, later statuses:** appear only once F11, F13 and F14 exist.
- **F10, blocking deletion of resolved cases:** needs the resolved status from F14.

## Build order

The core flow comes first. Within it, features that unlock more work go earlier, so the order doesn't follow the levels exactly.

| Step | Feature | Level | New technology introduced | Decide before starting |
|---|---|---|---|---|
| **Core flow** | | | | |
| 1 | F1 Sign up and sign in | 0 | Keycloak | None |
| 2 | F3 Register a found item | 1 | S3-compatible storage | Storage provider |
| 3 | F7 Submit a lost report (text only) | 1 | None | None |
| 4 | F11 Rank matches | 2 | Embedding model, pgvector, queue, worker | Embedding model, queue |
| 5 | F4 Extract details from a photo | 2 | Detector, VLM | VLM, [ADR-002](docs/architecture/adr/002-item-detector-location.md), [ADR-003](docs/architecture/adr/003-extraction-timing.md) |
| 6 | F13 Verify ownership | 3 | LLM | LLM, pass threshold |
| 7 | F14 Review and hand over | 4 | Email service | Email service |
| **Supporting** | | | | |
| 8 | F9 Track my reports | 2 | None | None |
| 9 | F5 Manage item records | 2 | None | None |
| 10 | F12 Match email alerts | 3 | None | None |
| 11 | F6 Browse found items | 2 | None | None |
| 12 | F8 Smart suggestions | 2 | None | None |
| 13 | F15 Direct release by staff | 3 | None | None |
| 14 | F2 Manage users | 1 | Keycloak admin API | None |
| 15 | F10 Delete a report | 2 | None | None |

- **F11 before F4:** matching works on attributes staff type by hand, and it unlocks F12, F13 and F15, then F14.
- **F2 is late:** seeded staff accounts are enough until then.
