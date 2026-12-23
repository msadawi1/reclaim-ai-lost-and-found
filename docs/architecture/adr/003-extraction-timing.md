# ADR-003: Run attribute extraction while staff wait

- **Status:** Proposed (needs verification once the VLM is chosen)
- **Date:** 22 Dec 2026
- **Decide by:** 24 Dec 2026 (together with ADR-002)

## Context

When staff upload a found-item photo, a VLM extracts its attributes and pre-fills the form. Staff review every extraction before the record is finalised.

The architecture diagram shows staff waiting for this step. Whether that is acceptable depends on how fast the VLM is, and no VLM has been chosen yet.

## Decision

Not final. Start with extraction running while staff wait, then measure it with the chosen VLM.

- **Fast enough:** keep it as it is.
- **Too slow:** run it in the background through a queue, similar to matching.

The limit for "too slow" is still to be set.

## Consequences

If staff wait:

- The flow is simple, and staff review the result with the item still in hand.
- A slow or failed VLM call holds up the officer.

If it runs in the background:

- Staff can move on to the next item without waiting.
- Records need a draft state, and staff need to know when one is ready to review.
- Matching can only start after staff have reviewed the extracted attributes.
