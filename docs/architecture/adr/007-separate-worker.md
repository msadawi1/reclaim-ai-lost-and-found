# ADR-007: Separate worker process

- **Status:** Accepted
- **Date:** 29 Dec 2026

Settles the tentative decision in [ADR-001](001-baseline-architecture.md), section 8.

## Context

Something must take matching jobs off the queue. It can run inside the API process or as its own process.

ADR-001 chose a separate worker tentatively, to be verified once the AI models, [ADR-002](002-item-detector-location.md) and [ADR-003](003-extraction-timing.md) were settled. If every model turned out to be a hosted network call, the API process could handle the work itself.

## Decision

Run the worker as its own process, whichever models are chosen. It uses the same code and the `reclaim` database, as the API does.

- CPU-heavy jobs can't freeze the API.
- A crash in a job doesn't take the API down, and restarting the API doesn't interrupt running jobs.

## Consequences

- The worker no longer depends on the model choice, so it can be built with F11 as planned.
- If the detector runs on the server (ADR-002) or extraction moves to the background (ADR-003), there is already a process outside the API to run it.
- There is one more process to run, deploy and monitor. If every model is a hosted call, this costs more than it strictly needs to.
- It does not reduce database load by itself; the cap on concurrent jobs does.
- On the same machine, the worker and the API still share CPU, so the worker may need a CPU limit.
- The queue technology must support a consumer in a separate process. It is still to be chosen.
