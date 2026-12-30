## Current Status (last updated: 29 Dec 2026, evening)

Phase: FYP 2, full system implementation + FYP 2 report.
FYP 1 interim report submitted July 2026 (uploaded PDF).

Deadlines:
- FYP 2 final report submission: 15 Feb 2027 (the AI roadmap says 14 Feb; confirm which)
- FYP 2 presentation / demo: TBD, confirm with supervisor
- AI models locked: 17 Jan 2027 (target, end of the roadmap's evaluation phase)

Scope (locked 2 Dec 2026): the full system, not a mock prototype.
- Claimant mobile app, staff web dashboard, admin console
- VLM attribute extraction from found-item photos
- Semantic matching of lost-item text against extracted attributes (embeddings + pgvector)
- Attribute-based verification sessions (questions from hidden attributes)
- Email notifications

Tech stack:
- Database: PostgreSQL 18 + pgvector 1.0.0 (PostgreSQL + pgvector planned in FYP 1 Ch5)
- Claimant app: React Native (planned in FYP 1 Ch5)
- Staff/admin web: Next.js (FYP 1 Ch5 planned React; Next.js is built on React)
- Backend framework: FastAPI
- Authentication: Keycloak 26.8.4, self-hosted
- Local environment: Docker Compose
- Photo storage: S3-compatible, provider TBD
- AI models: being evaluated, none chosen yet (see AI evaluation plan)
- Queue, email service and hosting: TBD

Build order (23 Dec 2026): features are built one at a time, end to end, in the order set in [`ROADMAP.md`](ROADMAP.md). This replaces the layer-by-layer order from the 13 Dec roadmap board. Now: F1, sign up and sign in (in progress).

F1 progress (28 Dec 2026):
- Done: Postgres and Keycloak run from one `compose.yaml`, with a healthcheck, startup order and passwords in `.env`
- Done: separate `keycloak` and `reclaim` databases, each with its own user, created by `init.sh`. Neither user can connect to the other's database
- Done: `reclaim` realm with the realm roles `claimant`, `staff` and `admin`. New accounts get `claimant` by default
- Next: register the web app (confidential client, secret + PKCE) and the mobile app (public client, PKCE only)
- Then: verify access tokens and roles in FastAPI, and link users to the `reclaim` database

AI evaluation progress (29 Dec 2026):
- Done: scoring method for VLM extraction, the "same" rubric and the first extraction prompt
- Done: one practice run with Qwen3-VL-4B on a watch photo. Hidden fields: precision 5/6, recall 5/8, F0.5 78%. It invented no marks, missed the fish logo and faint scratches, and said "stainless steel" instead of "metal". One photo only, so not evidence about the model
- Next: label 3 more items from different categories, including one plain item with no marks, before running the model on them
- Then: complete the dev set and compare the shortlisted VLMs

Work outside the feature roadmap:
- Design direction (done)
- Attribute schema (locked 15 Dec, revised 29 Dec)
- Evaluation datasets: dev set and final test set (in parallel with the features)
- Evaluate and improve the AI modules (time-boxed loop, started 29 Dec)
- System testing
- UAT with the Security Department

The report is written alongside the build.

System architecture (23 Dec 2026, pending verification):
- Both apps upload photos straight to storage with presigned URLs.
- Cropping, extraction and claimant suggestions run while the user waits. Extraction timing is still to be verified (ADR-003).
- Matching runs in the background through one queue and a worker. The worker is a separate process from the API (ADR-007).
- All AI models sit behind one swappable interface.
- One FastAPI application, organised by domain and feature (ADR-004). Both apps are organised by feature (ADR-005).
- One PostgreSQL server with two databases: `reclaim` (records and embeddings) and `keycloak`.
- Hidden fields are protected in the API through role-based response models.
- Verification questions are generated once per item. Each claimant gets one attempt per item.

Authentication design (planned, not built yet):
- Users sign in on Keycloak's login page. The apps and API never handle passwords.
- The `users` table in `reclaim` links to Keycloak through `keycloak_id`, which equals the token's `sub`.
- FastAPI checks the access token, the role and the user's `status`, so a suspension works immediately (FYP 1 section 4.6.7).
- The backend creates staff accounts through Keycloak's Admin API, adding `staff` and removing the default `claimant` role, so staff can't approve their own claims.

AI module design (15 Dec 2026, updated 29 Dec; model types decided, specific models not chosen):
- Extraction: item cropping (detector) + VLM, producing structured JSON in the schema below. Falls back to the full photo when the detector finds nothing. Use an open-vocabulary detector, because a fixed-class detector misses campus items. The detector is only kept if cropping measurably improves extraction (eval 4).
  - Justification: extraction is open-vocabulary structured generation. Only a VLM meets all six needs: structured output, free text, binding attributes to the right object, reading text, zero-shot use and bad-photo robustness. A CNN classifier outputs fixed labels only, CLIP gives scores and binds attributes poorly, and captioning gives unstructured text.
  - Known costs: hallucinated marks (capped at 4, staff review every extraction), weak on colour and material, needs a GPU.
  - Staff confirm each mark one by one instead of approving the whole form at once (proposed).
- Matching: embedding model + pgvector similarity.
- Suggestion: LLM, compared against fixed templates.
- Verification: LLM generates multiple-choice questions, compared against fixed templates; answers are compared deterministically.
  - Questions come from all hidden fields (brand, material, size, shape, marks), never public ones.
  - Distractors are drawn from other records in the same category. Any distractor that counts as "same" as the answer under the rubric is removed. Embedding similarity looks unsafe for this filter: in a 6-pair check with Qwen3-Embedding-0.6B and SBERT (MiniLM), every opposite pair ("top" / "bottom") scored higher than every true match. Replacement to be decided (eval 6).
  - Every question has an "I don't remember" option, scored neutrally.
  - The number of questions depends on the item's hidden attributes (5–10 where possible, minimum 3 per FYP 1). Items below the minimum go to staff for in-person verification.
  - The pass threshold allows one or two mistakes rather than requiring all correct.
  - Deterrence is evaluated and tuned if it isn't good enough.
  - Change from the prototype (open-ended questions): justify it in Ch5.

Attribute schema (locked 15 Dec 2026, revised 29 Dec 2026):

```python
Category = [  # confirmed 23 Dec 2026 against FYP 1 Figure 3.1
    "phone", "laptop", "tablet", "earbuds", "charger_cable",
    "power_bank", "bag", "wallet_purse", "water_bottle", "id_card", "access_card", "keys", "other",
]

Colour = [  # normalise other names: navy->blue, gold->yellow, chrome->silver
    "red", "orange", "yellow", "green", "teal", "blue", "purple", "pink",
    "black", "white", "grey", "brown", "beige", "silver",
]

Material = [  # added 29 Dec: everyday words an owner would use
    "metal", "plastic", "leather", "fabric", "rubber", "glass", "wood", "paper", "other",
]

VerificationPath = [
    "attribute",  # normal flow: hidden attributes generate questions
    "identity",   # ID documents, named items, containers holding an ID
    "unlock",     # lockable devices: matching, then unlock at counter
]

MarkType = [
    "sticker", "dent", "scratch", "writing", "keychain", "contents",
    "print",      # added 29 Dec: factory text or logos
    "other",
]
MarkSource = ["vlm", "staff"]

FoundItemRecord = {
    "item_id": str,
    "verification_path": VerificationPath,
    "public": {                      # shown in ranked list, never used for questions
        "category": Category,
        "item_name": str,            # added 29 Dec: short plain name, never the brand
        "primary_colour": Colour,
        "secondary_colour": Colour | None,
    },
    "hidden": {                      # withheld until verification; all used for matching
        "brand": str | None,         # free text
        "material": Material | None, # peripheral weight
        "size": str | None,          # free text, peripheral weight
        "shape": str | None,         # free text, peripheral weight
        "distinctive_marks": [       # max 4: unique marks first, then "print"
            {
                "type": MarkType,
                "location": str,     # free text
                "description": str,  # free text
                "source": MarkSource # only "vlm" marks scored in extraction eval
            }
        ],
    },
    "meta": {
        "found_location": str,       # shown in ranked list (FR-4)
        "found_at": datetime,
        "photo_url": str,
    },
}
```

Notes on the schema:
- `item_name` keeps the item's name when the category is `other` (e.g. "digital watch").
- Printed text and logos count as distinctive marks and can be used in questions, because an impostor only sees the category, name and colours.
- Container contents are logged by staff as marks of type `contents`, with `source: staff`. The VLM never outputs `contents`.
- The public listing title is built from public fields only, e.g. "Black and Red Water Bottle".

Evaluation datasets:
- Dev set (added 29 Dec 2026): about 20 items, separate from the test set, with good and bad photos. Used to compare models and prompts. Mistakes are allowed here.
- Final test set (13 Dec 2026): 2×2 matrix of photo quality (good vs bad: poor light, clutter or blur) × item distinctiveness (distinctive vs generic). 30 distinctive + 30 generic items, each photographed twice: 60 items, 120 photos. Each bad photo is tagged dark, cluttered or blurry. Run once, after the models are locked, for the Ch6 results.
- Two lost-item descriptions per item (specific and vague), ideally written by someone other than Mohammed.
- For the matching test, add text-only lookalike records. 60 items over 13 categories is too easy.
- Open-source sets only for extra stress-testing, not for the final evaluation.
- Labels are written from the photo alone, before any model runs, with `null` for anything the photo doesn't show.

AI evaluation plan (29 Dec 2026):

| # | Eval | Measure | Decides | Status |
|---|---|---|---|---|
| 1 | VLM, public fields | Accuracy per field | VLM | Designed |
| 2 | VLM, hidden fields | Precision, recall, F0.5 | VLM | Designed |
| 3 | LLM judge | Agreement with about 50 hand-graded pairs | Whether its scores can be trusted | Rubric written |
| 4 | Cropping | Evals 1 and 2 with no crop, hand crop, detector | Whether a detector is needed | Outline |
| 5 | Matching | How often the right item ranks first, for specific and vague descriptions | Embedding model | Outline |
| 6 | Near-synonym filter | Same or different on about 40 pairs | How distractors are filtered | Outline |
| 7 | Suggestions | Rank improvement after answers | LLM or templates | Outline |
| 8 | Verification questions | Leaked or unanswerable questions | LLM or templates | Outline |
| 9 | Verification overall | Impostors blocked, owners passed | Whether deterrence works | Outline |

Response time is recorded on every model run (no numeric target). User feedback comes from UAT.

Shortlist:
- VLM: Qwen3-VL-4B (prototype baseline), Qwen3.5-4B, one strong hosted model as a ceiling
- Embedding: keyword search, SBERT, Qwen3-Embedding-0.6B
- LLM: fixed templates, Qwen3.5-4B
- Judge: a different model family from the VLM

Scoring rules for extraction:
- A wrong hidden detail is worse than a missing one, because it creates a bad verification question. Staff review catches some inventions, so recall still counts at half weight: F0.5 = 1.25 × P × R ÷ (0.25 × P + R).
- Drop models below a minimum precision or recall, then rank by F0.5. Set the minimums after seeing the baseline.
- Public fields affect matching and the listing, not the questions, so they use accuracy.
- Marks are paired first (would both texts point to the same spot?), then type, location and description are graded separately.
- Report recall for unique marks separately from `print`.
- "Same" rubric: the real owner would say yes to both texts, and the VLM's text can't always be true (a location can't fit every item in the category, a description can't fit every mark of that type).
- Verdicts are same, different or review. Review means the model added a detail the label doesn't mention: check the photo, fix the label if needed, then rescore every model.
- Code grades fixed lists and brand (ignoring capitals). The LLM judge grades other free text. Embeddings are not used for grading.

Key decisions on record:
- Matching compares lost-item text against VLM-extracted attributes, never raw image-to-image similarity.
- The found-item photo and hidden attributes stay hidden until the claimant passes verification; staff approve every handover.
- Three roles: Claimant, Staff officer, Administrator (one oversight account).
- Authentication is delegated to Keycloak, not custom-built (28 Dec 2026).
- VLM extraction is scored by public vs hidden fields, with precision weighted above recall (29 Dec 2026).
- Supervisor feedback: no numeric speed targets in NFRs.

Deviations from FYP 1 to justify in the FYP 2 report:
- FR-4: colour is now public in the ranked list (FYP 1 withheld it). Justification: it helps claimants tell apart candidates of the same type, and it is never used for verification questions.
- Identity-based verification path for named, identity and lockable items (not in FYP 1).
- Container contents captured by staff for items without an ID (not in FYP 1).
- Item cropping added before VLM extraction (not in FYP 1), if eval 4 supports it.
- Verification questions are multiple choice with deterministic scoring.
- Keycloak handles sign-in, registration and account storage. This changes the login and registration screens (Figures 4.18 and 4.19) and the staff account flow (section 4.6.7). Justification: a proven server handles credentials more safely than custom code, at the cost of running one more service.

Open questions:
- FYP 2 presentation date.
- Updated Gantt chart.
- Detector location: on the device or on the server (ADR-002, was due 24 Dec). Eval 4 decides first whether a detector is needed.
- Extraction timing: while staff wait or in the background (ADR-003, was due 24 Dec). Decide from the recorded response times.
- How to filter near-synonym distractors, if not by embeddings.
- Student ID: where to store it, and how to support signing in with it as FYP 1 section 4.7.1 describes.
- Security Department interview: what they record, their most common items, whether they open bags.
- Verification: one field per question, or combined fields?

Risks:
1. Models not chosen (high): evaluation has started, but extraction, matching and verification work stays blocked until models are locked. Target: 17 Jan. ADR-002 and ADR-003 are past their 24 Dec date.
2. Evaluation data barely started (high): one practice item is labelled. The dev set (about 20 items) and test set (60 items, 120 photos) still have to be collected.
3. Weak deterrence on generic items (medium): few hidden attributes means few questions, so more items may fall back to staff verification.
4. AI roadmap conflicts (medium): Phase 3 plans to embed photos and Phase 4 lists image features (both contradict text-only matching). Phase 4 also leaves out model choice, extraction and verification evals.
5. Report timing (medium): the roadmap leaves only Feb 1–14 for writing; write Ch5 during the build instead.
6. Authentication overrun (medium): Keycloak is new to Mohammed. Time-box the rest of F1 so it doesn't delay the AI modules.