# ADR-001: Baseline architecture

- **Status:** Accepted (section 8 settled by [ADR-007](007-separate-worker.md))
- **Date:** 22 Dec 2026

Records the reasons behind the first version of `architecture.md`. It covers several decisions at once; later ADRs cover one each.

## 1. FastAPI backend

### Context

The backend uses many AI models, and Python has strong libraries for working with them. VLM and LLM calls are slow network calls.

### Decision

Write the backend in Python with FastAPI.

- **Python:** the API and the AI code live in one system and one language.
- **Async support:** model calls can run concurrently, so their waiting overlaps and total processing time drops.
- **Minimal:** work can start without extra complexity.

Django was rejected because it includes many components, such as templates, that this project mostly would not use.

### Consequences

- There is one backend to maintain, not two codebases in different languages.
- Async helps with waiting on network calls, not with CPU-heavy work such as local image processing, which would block the server if run in the same event loop.
- Parts that a larger framework includes must be chosen and set up separately.

## 2. PostgreSQL + pgvector

### Context

The data is relational: reports, items, matches and cases refer to each other. Semantic matching also needs vector similarity search.

### Decision

Use PostgreSQL with the pgvector extension for both records and embeddings.

- **Familiarity:** the developer already knows PostgreSQL.
- **Vector search:** pgvector adds semantic matching inside the same database, so no separate vector database is needed.
- **Open source:** it runs locally without any external service.
- **Relational:** it fits the shape of the data.

### Consequences

- There is one database to run, and records and embeddings don't need syncing between systems.
- pgvector is an extension, so it must be installed and enabled wherever the database is hosted.
- Vector search shares resources with normal queries. This is acceptable at campus scale.

## 3. React Native mobile app

### Context

Claimants will mostly file reports from their phones. In the FYP1 survey (33 respondents), a mobile app was the most preferred platform at 48%, and a further 42% were open to web access or either platform. NFR-3 requires the claimant interface to be a mobile application.

### Decision

Build the claimant interface as a mobile app, because it is more usable and user-friendly for people on their phones.

Use React Native to build it.

- **Familiarity:** the developer already knows it.
- **Shared ecosystem:** it is close to React, which the Next.js web app also uses, so common utilities can be shared between the two apps.

Flutter was rejected because it would mean a different technology for mobile than for the web.

### Consequences

- Both apps use one ecosystem and one language, TypeScript.
- Logic such as types, validation and formatting can be shared, but UI components cannot be shared directly.
- Sharing needs a common package in the repo, which does not exist yet.

## 4. Next.js web app

### Context

Staff and administrators need a web dashboard. Every page requires sign-in, and most pages display data. FYP1 planned it in React. React alone does not include routing and other parts of a full web app, so they have to be chosen and added separately.

### Decision

Use Next.js.

- **Server-side rendering (main reason):** the whole app is behind sign-in. The server can check the session and fetch data before sending a page, so signed-out users never receive dashboard content and the auth token can stay out of browser JavaScript.
- **Complete framework:** routing and the overall front-end structure come with it, so there is no need to select and combine separate packages such as React Router.

Plain React was rejected because it would need extra packages to reach the same result.

### Consequences

- Fewer front-end setup decisions, and it stays in the React ecosystem shared with the mobile app.
- Server-rendered pages are not interactive by themselves. This is acceptable because most pages are dashboards; the interactive parts, such as photo upload and editing extracted fields, use client components.
- It adds a second server to host next to FastAPI. Static export is not an option with per-request rendering.
- FastAPI must still check authorisation on every request. Server rendering does not replace that.
- Business logic stays in FastAPI, not in Next.js server code.

## 5. S3-compatible storage with direct uploads

### Context

Found items must have a photo, and claimants can attach one to a report. Photos are large files, and sending them through the API would add delay and load.

### Decision

Store photos in S3-compatible object storage, not Amazon S3 specifically. The apps upload directly to it using presigned URLs issued by the API.

- **Scalable:** object storage grows easily with the number of photos.
- **Performance:** photos don't pass through the server, which avoids the extra delay and keeps the API free for other requests.

### Consequences

- The provider can be chosen or changed later, and a compatible server can run locally during development.
- Presigned URLs are temporary, so the apps never hold storage credentials.
- The database must store each photo's metadata, such as its object key, type, size, uploader and linked record, so it can be found later. The photo itself stays in storage.
- Only authorised users may reach a photo. The bucket must be private, and the API checks permission before issuing a short-lived link. Claimants must not receive a link to a found item's original photo before passing verification.
- The API does not see the file during upload, so it must check type and size afterwards or restrict them in the presigned request.
- Uploads that are never attached to a record need cleaning up.

## 6. Extraction while staff wait

Needs verification. See [ADR-003](003-extraction-timing.md).

## 7. Matching queue

### Context

Many matching jobs may need to run around the same time, and each one uses the database, whose resources are limited.

### Decision

Put matching jobs in a queue, so they are processed at a controlled rate and don't all hit the database at once.

The queue technology is still to be chosen.

### Consequences

- Bursts of new records wait their turn and don't overload the database.
- The API can respond without waiting for matching, so matches appear after a short delay.
- Something must consume the queue, and the number of jobs it runs at once must be capped.
- Failed jobs need retries, and a job may run more than once, so it must be safe to repeat.

## 8. Separate worker

**Not verified yet.** This is a tentative decision.

### Context

Something must take matching jobs off the queue. It can run inside the API process or as its own process. If every AI model is a hosted network call, the work is mostly waiting and the API process could handle it. A local embedding model, a server-side detector (ADR-002) or background extraction (ADR-003) would add heavy or slow work.

### Decision

Tentatively, run a separate worker process that uses the same code and database as the API.

- CPU-heavy jobs can't freeze the API.
- A crash in a job doesn't take the API down, and restarting the API doesn't interrupt running jobs.

Verify this once the models, ADR-002 and ADR-003 are settled.

### Consequences

- There is one more process to run and monitor.
- It does not reduce database load by itself; the cap on concurrent jobs does.
- On the same machine, the worker and the API still share CPU, so the worker may need a CPU limit.

## 9. Swappable model interface

### Context

The system depends on several AI models, and neither the models nor their providers have been chosen. Calling a provider directly from the rest of the code would tie the system to it.

### Decision

Put the AI models behind an interface that defines what the system needs from them. Any LLM or VLM provider can be used if it supports those basics, and it can be changed internally without changing how the rest of the system calls it.

### Consequences

- Providers can be compared or replaced by changing only the code behind the interface, in the backend's `clients/` layer.
- Fake models can stand in during testing.
- The interface can only rely on features that every suitable provider offers, such as structured output. Provider-specific features stay behind it.
- Prompts may still need adjusting for each model.
- Changing the embedding model also means re-embedding every stored record, because vectors from different models can't be compared.

## 10. AI model types

These choices are already justified in the FYP1 report's literature review (Chapter 2) and in `STATUS.md`, so they are only summarised here.

| Model type | Used for | Reason | Justified in |
|---|---|---|---|
| Detector | Isolating the item before extraction | A specialised model crops the photo, so the VLM isn't distracted by the background. It must be open-vocabulary to handle any campus item. | `STATUS.md`. Chapter 2 reviews YOLO-based cropping and notes its weakness on untrained objects |
| VLM | Extracting structured attributes | It is open-vocabulary, so it can recognise and describe any item in a photo. | Chapter 2, "Computer Vision for Object Attribute Extraction"; `STATUS.md` |
| Embedding model | Semantic matching | It matches items by meaning, not by keywords. | Chapter 2, "Semantic Text Matching using Neural Sentence Embedding Approaches" |
| LLM | Suggestions and verification questions | Questions must be generated from each item's attributes, and LLMs are strong at this kind of text generation. | Chapter 2 supports suggestions through its review of LLM query refinement (Zong et al., 2025) |

Specific models are not chosen yet. The detector's location is covered in [ADR-002](002-item-detector-location.md).

## 11. Verification questions generated once per item

### Context

Verification must let the real owner through while making it hard for a false claimant to guess.

### Decision

- **Generated once:** questions are generated once per item and stored in the database. This is more efficient and gives faster responses than generating them on every request.
- **One attempt:** a claimant gets a single attempt per item. If they fail, they are locked out of claiming it online.
- **Multiple choice with distractors:** each question includes plausible wrong choices. They act as noise for a false claimant, while the real owner recognises the correct answer. This lowers the chance of claiming an item by guessing.

### Consequences

- Distractors must be believable, or the correct answer stands out. `STATUS.md` draws them from other records in the same category and filters out near-synonyms.
- Every claimant for an item gets the same questions, so they must be protected from leaking. Claimants should not be told which answers were wrong.
- If staff edit an item's hidden attributes, its questions must be regenerated.
- A genuine owner who fails has no second try online, so they need an in-person route through staff.
- Guessing is still possible, especially on items with few questions, so the pass threshold must depend on the number of questions.

## 12. Hidden fields protected in the API

### Context

Verification only works if claimants can't see a found item's photo or hidden attributes beforehand. Anything sent to an app can be read by inspecting its network traffic, even if the app doesn't display it.

### Decision

Enforce this in the API with a separate response model for each role. Hidden fields are never sent to a claimant who has not passed verification.

### Consequences

- Inspecting the apps or their traffic reveals nothing hidden.
- Correct answers get the same protection: the app receives only questions and choices, and the API does the scoring.
- Separate response models must be maintained, with tests that check nothing hidden leaks.

## 13. External auth provider

### Context

The system needs sign-in for three roles, each with different permissions. Authentication itself is not what the project is about.

### Decision

Use Keycloak as a separate auth provider, not custom-built sign-in.

- **Faster development:** sign-in does not have to be built from scratch.
- **Clear role system:** the provider gives a defined way to manage roles and the permissions of each.
- **Data stays in-house:** user data is kept on the project's side, not with a third party.
- **Open source:** it can be hosted locally.

Clerk was rejected because it is a hosted service that stores user data with a third party. It would have been quicker to set up.

### Consequences

- The provider says who a user is and which role they have. FastAPI must still verify the token and enforce what that role may do on every request.
- Rules tied to specific records, such as whether a claimant has passed verification for an item, stay in the backend.
- Self-hosting means another server to set up, secure and keep running.
- If Keycloak is down, nobody can sign in.

## 14. Email service

### Context

Claimants should not have to keep checking the app for a match, and staff need to know when a case is waiting for review. FYP1 requires email for both (FR-10 and FR-11).

### Decision

Send alerts by email through an external email service. Emails sent from a self-run server often land in spam.

### Consequences

- Failed emails need to be retried.
- Emails must never include an item's hidden details.
- The specific service is still to be chosen.
