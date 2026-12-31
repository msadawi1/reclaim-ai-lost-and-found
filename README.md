# Reclaim

Reclaim is an AI-assisted lost-and-found system for the MMU Cyberjaya campus (final year project). Security staff log found items, claimants report lost ones, and the system matches them. Claimants must answer questions about hidden details before they see the item, and staff approve every handover.

| Folder | What it is | Built with | State |
|---|---|---|---|
| [`backend/`](backend/README.md) | API for both apps | FastAPI, PostgreSQL + pgvector | Skeleton |
| `claimant-app/` | Mobile app for claimants | Expo, React Native | Home and browse on sample data |
| `staff-app/` | Dashboard for staff and administrators | Next.js | Not started |
| `docs/` | [Architecture](docs/architecture/architecture.md), decisions and [feature list](docs/domain/features.md) | | |
| `fyp1-demo/` | FYP1 prototype, kept for reference | React, Vite | Finished |

[`STATUS.md`](STATUS.md) has the current scope and decisions.

## Principles

All three codebases are organised the same way:

1. **Organise by feature, not by file type.** Everything a feature needs sits in its own folder, so it can be built and tested end to end without opening unrelated files.
2. **Use the same names everywhere.** Features are grouped into the same domains in every codebase: accounts, found items, lost reports, matching and claims. "Browse found items" is `found_items/browse/` in the backend and `features/found-items/browse/` in the mobile app.
3. **Start inside the feature.** Move code to `shared/` only when a second feature needs it.
4. **`shared/` never depends on a feature.**
5. **Create folders only when they are needed.** The layouts below show where things go. They are not a list of folders to create in advance.
6. **The backend protects hidden fields.** Brand, material, size, shape, distinctive marks and the photo must never be sent to a claimant before they pass verification. Hiding them in an app is not enough.

## Backend

```
backend/app/
  found_items/            # domain
    models.py             # tables shared by the domain's features
    repository.py         # queries shared by the domain's features
    register/             # feature
      router.py           # HTTP endpoints
      schemas.py          # request and response shapes
      service.py          # business logic
  accounts/  lost_reports/  matching/  claims/
  shared/
    core/                 # config, database, security
    clients/              # AI models, email, storage
    routers/              # health check
  models.py               # imports every domain's models
  main.py
backend/tests/            # one folder per domain, one file per feature
```

- Imports go one way: `router → service → repository → models`.
- Features in a domain share its tables and queries, because they work on the same data.
- A domain may call another domain's services, but not its repository or models.
- If claimants and staff both use a feature, each gets its own router and schemas.

The [backend README](backend/README.md) has the full layer rules.

## Mobile and web apps

Both apps use the same three folders. They can, because Expo Router and Next.js both build their routes from files in `src/app/`.

```
src/
  app/                    # routes and layouts
  features/
    found-items/          # domain
      browse/             # feature
        browse-screen.tsx
        components/       # UI only this feature uses
        hooks/            # state and data hooks
        utils/            # helpers
        api.ts            # backend calls
        schemas.ts        # data shapes
        index.ts          # what the rest of the app may import
  shared/
    components/           # button, card, text
    hooks/
    lib/                  # formatting and other helpers
    schemas/              # data shapes used by several features
    theme/                # colours, fonts, spacing
```

- Imports go one way: `app → features → shared`.
- Features don't import from each other. A page that needs several features combines them in its route file.
- Code outside a feature imports only from its `index.ts`. Inside a feature, use relative imports.
- Each app has only the features its users need.

### Mobile app (`claimant-app/`)

- `src/app/(tabs)/index.tsx` is the home page. It combines browsing and report tracking. The parts only home uses, such as its header and search field, are in `features/home/`, which is a page rather than one of the five domains.
- Data comes from TanStack Query hooks. Until the backend is ready, each `api.ts` returns sample data, and `shared/sample-data/` holds the samples used by more than one feature.
- `src/theme-lab/` and `src/app/live-settings.tsx` are development tools, not product features.

### Web app (`staff-app/`)

Not started. It will follow the layout above, with these differences:

- Staff and administrators get separate route sections, `app/staff/` and `app/admin/`.
- Pages mostly fetch data on the server, so many features won't need a `hooks/` folder.

## Decisions

The reasons are recorded in [ADR-004](docs/architecture/adr/004-backend-code-structure.md) and [ADR-008](docs/architecture/adr/008-backend-test-location.md) for the backend, and [ADR-005](docs/architecture/adr/005-frontend-code-structure.md) for the apps.
