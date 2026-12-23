# Reclaim Backend: Structure

One FastAPI application, organised by domain, then by feature. Everything a feature
needs sits in its own folder, so it can be built and tested end to end.
The feature list is in [`docs/domain/features.md`](../docs/domain/features.md).

```
app/
  accounts/
  found_items/
    models.py             # tables shared by the domain's features
    repository.py         # queries shared by the domain's features
    register/             # one folder per feature
      router.py
      schemas.py
      service.py
      tests/
    browse/
  lost_reports/
  matching/
  claims/
  shared/                 # used by several domains
    core/                 # config, database, security, base errors
    clients/              # VLM, embeddings, LLM, email, storage
    routers/              # health check
  models.py               # imports every domain's models
  main.py
```

This is the target layout. Create a feature folder or file only when you start building it.

## Rules for domains and features

- Features in the same domain share its `models.py` and `repository.py`, but don't import from each other.
- A domain may call another domain's services, never its repository or models.
- `shared/` never imports from a domain.
- If claimants and staff both use a feature, give each its own router and schemas, for example
  `claimant_schemas.py` and `staff_schemas.py`. Claimant schemas must not include hidden fields.
- Admin endpoints need their own role check.
- Import every domain's models in `app/models.py`, or `init_db` and Alembic won't see the tables.
- Packages in `shared/` export their public names from `__init__.py`. Import from the package, not the
  file: `from app.shared.core import settings`, not `from app.shared.core.config import settings`.
  Files inside a package import each other by file, to avoid circular imports.

## Layers

Imports flow one way: `router → service → repository → models`.
Services may also call `shared/clients`.

**Models vs schemas:** `models.py` holds SQLAlchemy ORM models (database tables).
`schemas.py` holds Pydantic models (API request/response validation). They are
kept separate on purpose. SQLModel is not used.

| Layer | Purpose | Knows | Must not know |
|---|---|---|---|
| `router.py` | HTTP in/out | Paths, status codes, auth, schemas, which service to call | SQL, DB session, business rules |
| `schemas.py` | Pydantic API data contracts | Field types, validation, what each role may see | Storage, logic, other layers |
| `service.py` | Business logic (use cases) | Rules, workflows, repositories, clients | HTTP, `HTTPException`, SQL, which model is behind a client |
| `repository.py` | Database queries | DB session, ORM models, SQL, pgvector search | Business rules, HTTP, schemas |
| `models.py` | SQLAlchemy table definitions | Columns, types, relationships, constraints | Any other layer |
| `shared/clients/` | External systems (VLM, embeddings, email, storage) | API keys, endpoints, model names, retries | Business logic, DB, HTTP |
| `shared/core/` | Shared setup | Config, DB session factory, security, base errors | Any specific domain |
| `main.py` | App entry | Router registration, middleware, error handlers | Endpoints, logic |

## Layer rules

- Never return an ORM model from a router. Always use a schema (hidden attributes must not leak).
- Services raise domain errors. `main.py` maps them to HTTP codes.
- Swapping the VLM or embedding model changes one file in `shared/clients/`.
