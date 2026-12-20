# Reclaim Backend: Layers

Imports flow one way: `routers → services → repositories → models`.
Services may also call `clients`. `core` and `schemas` are shared.

**Models vs schemas:** `models/` are SQLAlchemy ORM models (database tables).
`schemas/` are Pydantic models (API request/response validation). They are
kept separate on purpose. SQLModel is not used.

| Layer | Purpose | Knows | Must not know |
|---|---|---|---|
| `routers/` | HTTP in/out | Paths, status codes, auth, schemas, which service to call | SQL, DB session, business rules |
| `schemas/` | Pydantic API data contracts | Field types, validation, what each role may see | Storage, logic, other layers |
| `services/` | Business logic (use cases) | Rules, workflows, repositories, clients | HTTP, `HTTPException`, SQL, which model is behind a client |
| `repositories/` | Database queries | DB session, ORM models, SQL, pgvector search | Business rules, HTTP, schemas |
| `models/` | SQLAlchemy table definitions | Columns, types, relationships, constraints | Any other layer |
| `clients/` | External systems (VLM, embeddings, email, storage) | API keys, endpoints, model names, retries | Business logic, DB, HTTP |
| `core/` | Shared setup | Config, DB session factory, security, base errors | Any specific resource |
| `main.py` | App entry | Router registration, middleware, error handlers | Endpoints, logic |

## Rules
- Never return an ORM model from a router. Always use a schema (hidden attributes must not leak).
- Services raise domain errors. `main.py` maps them to HTTP codes.
- Swapping the VLM or embedding model changes one file in `clients/`.
- `tests/` sits next to `app/` and mirrors its structure.