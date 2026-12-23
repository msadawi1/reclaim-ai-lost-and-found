# ADR-002: Run the item detector on the user's device

- **Status:** Proposed (deferred until the experiment below is done)
- **Date:** 22 Dec 2026
- **Decide by:** 24 Dec 2026

## Context

A detector isolates the item in a photo so the VLM gets a clearer image. It can get this wrong, so users should see a preview before submitting, then either accept the result or go back to the original photo.

The baseline architecture runs the detector on the server. Detection is CPU-heavy, so there it would need its own worker with limited CPU to avoid slowing down the API.

## Decision

Not final. The current preference is to run the detector on the user's device, so the preview is as close to instant as possible, runs on demand and doesn't depend on the server.

The final choice depends on an experiment with lightweight models on client devices. Compare:

- Detection quality on campus items
- Time to preview on a typical phone and in the browser
- Model download size

`STATUS.md` requires an open-vocabulary detector, because fixed-class models miss campus items. YOLOE-26 (nano) is a candidate to test.

**Fallback:** run the detector on the server in a separate worker, with the same preview and revert.

## Consequences

If the detector runs on the device:

- The server does less work, and the preview needs no upload.
- It must work in both the web app (staff) and the mobile app (claimants).
- The mobile app will probably need a development build, because Expo Go only includes its bundled native modules.
- Speed will vary between devices.
