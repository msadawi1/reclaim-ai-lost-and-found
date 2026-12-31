# Reclaim Backend: Structure

One FastAPI application, organised by domain, then by feature. Each feature's code sits
in its own folder, so it can be built and tested end to end. Tests live in `tests/`.
The feature list is in [`docs/domain/features.md`](../docs/domain/features.md).

```
app/
  accounts/
  found_items/
    models.py             # tables shared by the domain's features
    repository.py         # queries shared by the domain's features
    exceptions.py         # errors shared by the domain's features
    register/             # one folder per feature
      router.py
      schemas.py
      service.py
    browse/
  lost_reports/
  matching/
  claims/
  shared/                 # used by several domains
    core/                 # config, database, security, errors, logging
    clients/              # VLM, embeddings, LLM, email, storage
    routers/              # health check
  models.py               # imports every domain's models
  main.py
tests/                    # one folder per domain, one file per feature
  test_health.py
  found_items/
    test_register.py
    test_browse.py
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
| `shared/core/` | Shared setup | Config, DB session factory, security, base errors, exception handlers, logging | Any specific domain |
| `main.py` | App entry | Router, middleware and exception handler registration | Endpoints, logic |

## Layer rules

- Never return an ORM model from a router. Always use a schema (hidden attributes must not leak).
- Services raise domain errors. The exception handlers map them to HTTP codes.
- Swapping the VLM or embedding model changes one file in `shared/clients/`.

## Exception handlers

Code raises errors. Handlers turn them into responses, in one place.

| File | Contains |
|---|---|
| `shared/core/exceptions.py` | Base errors, such as `NotFoundError`. Not created yet: add it with the first domain error |
| `<domain>/exceptions.py` | Domain errors that extend a base error, such as `ItemNotFound(NotFoundError)` |
| `shared/core/exception_handlers.py` | The handlers and `register_exception_handlers(app)`, called once in `main.py` |

- A handler also catches subclasses, so a new domain error needs no new handler. This also keeps `shared/` from importing a domain.
- Errors never carry status codes. Only the handlers know HTTP.
- Only routers may raise `HTTPException`. FastAPI already handles it, so don't write a handler for it.
- Don't use `try/except` to build a response. Catch an error only if you can recover from it, for example by retrying.
- Every error returns `{"detail": "..."}`, the same as FastAPI's own errors.
- Never return `str(exc)` or hidden item details to the user.

## Logging

| File | Contains |
|---|---|
| `shared/core/logging.py` | `setup_logging()`, called once at the top of `main.py` |
| `shared/core/request_id.py` | Middleware that gives each request an ID, and the filter that adds it to every log line |

- Create one logger per file: `logger = logging.getLogger(__name__)`.
- Log important events in services, such as "item registered". Uvicorn already logs each request.
- Log IDs, not contents. Never log hidden item details, answers, tokens or personal data.
- Don't log an error and then raise it. The handler logs it.

## Tests

Run them with `uv run pytest`.

- **Unit tests** check one rule in a service, with no database or HTTP.
- **Integration tests** send a request through the app with `TestClient`, or run a query against a real Postgres.
- Both go in the feature's file, for example `tests/found_items/test_register.py`.
- Each test checks one behaviour, and its name says what should happen: `test_claimant_cannot_see_brand`.
- Test what would hurt most if it broke: hidden details, roles, scoring and double claims.