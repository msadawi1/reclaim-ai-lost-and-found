## Current Status (last updated: 31 Dec 2026)

Phase: FYP 2, full system implementation + FYP 2 report.
FYP 1 interim report submitted July 2026 (uploaded PDF).

Deadlines:
- FYP 2 final report submission: 15 Feb 2027 (working target 14 Feb; confirm the official date)
- FYP 2 presentation / demo: TBD, confirm with supervisor
- AI models chosen (targets): VLM 10 Jan, embedding model 17 Jan, question generation 24 Jan
- Main path working (photo, match, verify, hand over): 24 Jan 2027
- Features frozen and all evaluation items labelled: 31 Jan 2027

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
- CI: GitHub Actions, running Ruff and pytest on every push
- Photo storage: S3-compatible, provider TBD
- AI models: being evaluated, none chosen yet (see AI evaluation plan)
- Queue, email service and hosting: TBD
- Planned tools: SonarQube (after F1), Sentry, Langfuse, Redis, then Prometheus, Grafana and AWS if time allows

Build order (30 Dec 2026): features are built one at a time, end to end, in the order set in [`fyp2-roadmap.md`](fyp2-roadmap.md). The main path comes first: F1, F3, F4, F7, F11, F13, F14. Now: F1, sign up and sign in (due 3 Jan).

Backend foundations (done 30 Dec 2026):
- `/health` (is the app running) and `/health/ready` (are Postgres and pgvector available)
- Central exception handlers: services raise errors, and the handlers turn them into HTTP codes
- Logging, with a request ID on every line and in the response header
- First pytest test. Tests live in `tests/`, with one folder per domain
- CI on every push. Its first test run failed on missing environment values and passed once they were added. Keep screenshots of both for Ch6

F1 progress (31 Dec 2026):
- Done: Postgres and Keycloak run from one `compose.yaml`, with a healthcheck, startup order and passwords in `.env`
- Done: separate `keycloak` and `reclaim` databases, each with its own user, created by `init.sh`. Neither user can connect to the other's database
- Done: `reclaim` realm with the realm roles `claimant`, `staff` and `admin`. New accounts get `claimant` by default
- Next: register the web app (confidential client, secret + PKCE) and the mobile app (public client, PKCE only)
- Then: verify access tokens and roles in FastAPI, and link users to the `reclaim` database

AI evaluation progress (31 Dec 2026):
- Done: scoring method, "same" rubric, evaluation plan (settled 30 Dec) and extraction prompt v3
- Done: practice runs with Qwen3-VL-4B on one watch, with clear and blurred photos and prompts v1 to v3. The temperature wasn't fixed and it's only one item, so the scores are not evidence about the model
- Learned from the runs: `material` needs a fixed list, details must not be repeated in marks, and the model invents text it can't read on blurred photos
- Done: temperature set to 0 for Qwen3-VL-4B, in `evals/runs/Modelfile`
- Next: put the new categories in the prompt (v4)
- Next: label 3 more items from different categories, including one plain item with no marks, before running the model on them
- Then: complete the dev set and compare the shortlisted VLMs

Security Department (31 Dec 2026):
- The manager is open to hearing the proposal in early January. Prepare the brief document first: purpose, planned activities, information collected and confidentiality.
- Until permission is given: dummy data only, no real student information and no confidential records.
- SOP received (MMU/SECD/SOP/01, version 4.1, 2 Jan 2020, pending review). Ask before citing it.
  - Items are recorded twice: by the guards, then by the management office (SMO).
  - Items are published within 7 days of the date found, and disposed of or donated after 6 months.
  - It doesn't say how to check ownership, what to do when someone reports a lost item, which details to record, or how to handle ID cards. Staff do ask verification questions (FYP 1 section 3.2.3), but the step is informal and undocumented.
- Bulletin board count: 6 posts, dated from 9 Sep 2025, with 60 items. Posts name only the type of item, with no proper description. The exception is ID cards, where the owner's name or ID is posted publicly.

| Category | Items in the posts |
|---|---|
| `id_card` (13 student IDs, 5 others) | 18 |
| `wallet` | 8 |
| `electronic_accessory` | 8 |
| `other` (4 pencil cases, 2 unspecified accessories, umbrella, spectacles) | 8 |
| `clothing` | 7 |
| `watch` | 4 |
| `access_card` | 3 |
| `water_bottle` | 2 |
| `keys` | 2 |
| `device`, `bag` | 0 |

- Limits of the count: only 6 posts, and they show what was posted, not everything that was found.
- Student Welfare Division: nice to have, only after the Security Department.

Work outside the feature roadmap:
- Design direction (done)
- Attribute schema (locked 15 Dec, revised 29 and 31 Dec)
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

AI module design (15 Dec 2026, updated 31 Dec; model types decided, specific models not chosen):
- Extraction: item cropping (detector) + VLM, producing structured JSON in the schema below. Falls back to the full photo when the detector finds nothing. Use an open-vocabulary detector, because a fixed-class detector misses campus items. The detector is only kept if cropping measurably improves extraction (eval 4).
  - Justification: extraction is open-vocabulary structured generation. Only a VLM meets all six needs: structured output, free text, binding attributes to the right object, reading text, zero-shot use and bad-photo robustness. A CNN classifier outputs fixed labels only, CLIP gives scores and binds attributes poorly, and captioning gives unstructured text.
  - Known costs: hallucinated marks (capped at 4, staff review every extraction), weak on colour and material, needs a GPU.
  - Staff confirm each mark one by one instead of approving the whole form at once (proposed).
  - Temperature 0 for extraction and the LLM judge, in testing and in production.
  - ID cards skip the VLM: staff type the name or student ID, and Reclaim emails the owner (proposed 31 Dec). This keeps personal data away from the model.
- Matching: embedding model + pgvector similarity.
  - Category is a hint, not a filter. An item is never ruled out because its category differs (proposed 31 Dec).
- Suggestion: LLM, compared against fixed templates.
- Verification: LLM generates multiple-choice questions, compared against fixed templates; answers are compared deterministically.
  - Questions come from all hidden fields (brand, material, size, shape, marks), never public ones.
  - Distractors are drawn from records of the same kind of item (same category and a similar `item_name`), because `device` and `electronic_accessory` now hold very different items (proposed 31 Dec). Any distractor that counts as "same" as the answer under the rubric is removed. Embedding similarity looks unsafe for this filter: in a 6-pair check with Qwen3-Embedding-0.6B and SBERT (MiniLM), every opposite pair ("top" / "bottom") scored higher than every true match. Replacement to be decided (eval 6).
  - Every question has an "I don't remember" option, scored neutrally.
  - The number of questions depends on the item's hidden attributes (5–10 where possible, minimum 3 per FYP 1). Items below the minimum go to staff for in-person verification.
  - The pass threshold allows one or two mistakes rather than requiring all correct.
  - Deterrence is evaluated and tuned if it isn't good enough.
  - Change from the prototype (open-ended questions): justify it in Ch5.

Attribute schema (locked 15 Dec 2026, revised 29 and 31 Dec 2026):

```python
Category = [  # revised 31 Dec 2026 using the bulletin board count
    "device",                # phone, laptop, tablet
    "electronic_accessory",  # earbuds, charger, cable, power bank, calculator, fan
    "wallet",                # wallet, coin purse, cardholder
    "bag",                   # backpack, handbag
    "clothing",              # sweater, tie, shoes
    "watch",
    "water_bottle",          # bottle, tumbler
    "keys",                  # keys, key fob
    "other",                 # pencil case, umbrella, spectacles
    "id_card",               # student ID, IC, i-Kad (not in the AI tests)
    "access_card",           # access card, MyRapid, Touch 'n Go (not in the AI tests)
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
        "primary_colour": Colour,    # public or hidden: see open questions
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
- `category` decides how an item is handled, and `item_name` says exactly what it is ("laptop" in `device`, "umbrella" in `other`). The form shows examples under each category.
- A detail already in a main field is not repeated in the marks. Repeats are ignored when scoring.
- Printed text and logos count as distinctive marks and can be used in questions, because an impostor only sees the category, name and colours.
- Container contents are logged by staff as marks of type `contents`, with `source: staff`. The VLM never outputs `contents`.
- The public listing title is built from public fields only, e.g. "Black and Red Water Bottle".

Evaluation datasets:
- 9 tested categories. ID and access cards are left out.
- Dev set: 2 different items per category (18 items, 36 photos). Used to compare models and prompts. Mistakes are allowed here.
- Final test set: 5 different items per category (45 items, 90 photos). Run once, after the models are locked, for the Ch6 results.
- Total: 63 items and 126 photos (91 items and 182 photos with the old 13 categories). Don't go lower, because the scores get less reliable.
- Each item is photographed twice, once well and once badly. Each bad photo is tagged dark, cluttered or blurry.
- Mix distinctive and generic items in every category, and mix the kinds of item inside `device` and `electronic_accessory`.
- Dev and test items never overlap. No names or IDs are visible in any photo.
- Two lost-item descriptions per item (specific and vague), ideally written by someone other than Mohammed.
- For the matching test, add text-only lookalike records. 45 items over 9 categories is too easy.
- Open-source sets only for extra stress-testing, not for the final evaluation.
- Labels are written from the photo alone, before any model runs, with `null` for anything the photo doesn't show.

AI evaluation plan (settled 30 Dec 2026):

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
- Detector: no crop, hand crop, Grounding DINO
- Judge: a different model family from the VLM

Scoring rules for extraction:
- A wrong hidden detail is worse than a missing one, because it creates a bad verification question. Staff review catches some inventions, so recall still counts at half weight: F0.5 = 1.25 × P × R ÷ (0.25 × P + R).
- Drop models below a minimum precision or recall, then rank by F0.5. Set the minimums after seeing the baseline.
- Public fields affect matching and the listing, not the questions, so they use accuracy.
- Marks are paired first (same place, and could be the same thing), then type, location and description are graded separately.
- All hidden marks count equally, including `print`.
- "Same" rubric: the real owner would say yes to both texts, and the VLM's text can't always be true (a location can't fit every item in the category, a description can't fit every mark of that type).
- Verdicts are same, different or review. Review means the model added a detail the label doesn't mention, or contradicted the label: check the photo, fix the label if needed, then rescore every model.
- Code grades fixed lists and brand (ignoring capitals). The LLM judge grades other free text. Embeddings are not used for grading.

Key decisions on record:
- Matching compares lost-item text against VLM-extracted attributes, never raw image-to-image similarity.
- The found-item photo and hidden attributes stay hidden until the claimant passes verification; staff approve every handover.
- Three roles: Claimant, Staff officer, Administrator (one oversight account).
- Authentication is delegated to Keycloak, not custom-built (28 Dec 2026).
- VLM extraction is scored by public vs hidden fields, with precision weighted above recall (29 Dec 2026).
- Categories were reduced from 13 to 11, and 9 of them are used in the AI tests (31 Dec 2026).
- Supervisor feedback: no numeric speed targets in NFRs.

Deviations from FYP 1 to justify in the FYP 2 report:
- FR-4: colour is now public in the ranked list (FYP 1 withheld it). Justification: it helps claimants tell apart candidates of the same type, and it is never used for verification questions. Under review, see open questions.
- FR-2: ID cards are not read by the VLM, if the ID card proposal is adopted. Justification: the name or student ID identifies the owner directly, and personal data stays away from the model.
- Identity-based verification path for named, identity and lockable items (not in FYP 1).
- Container contents captured by staff for items without an ID (not in FYP 1).
- Item cropping added before VLM extraction (not in FYP 1), if eval 4 supports it.
- Verification questions are multiple choice with deterministic scoring.
- Keycloak handles sign-in, registration and account storage. This changes the login and registration screens (Figures 4.18 and 4.19) and the staff account flow (section 4.6.7). Justification: a proven server handles credentials more safely than custom code, at the cost of running one more service.

Open questions:
- FYP 2 presentation date.
- Updated Gantt chart.
- Colour: keep it public, or hide it as FR-4 says? For hiding: none of the 60 items in the posts is properly described, and it removes a deviation from FYP 1. For keeping: it helps claimants tell similar items apart. If it's hidden, update the schema, the listing title and evals 1 and 2.
- `access_card` verification: these cards often carry no name, so neither the identity path nor the attribute path fits well.
- Blurry or cluttered photos: warn staff to retake, or block the photo?
- Bulletin board count: are the 6 posts all the posts since 9 Sep 2025? If so, posting is far slower than the SOP's 7 days.
- Detector location: on the device or on the server (ADR-002, was due 24 Dec). Eval 4 decides first whether a detector is needed.
- Extraction timing: while staff wait or in the background (ADR-003, was due 24 Dec). Decide from the recorded response times.
- How to filter near-synonym distractors, if not by embeddings.
- Student ID: where to store it, and how to support signing in with it as FYP 1 section 4.7.1 describes. Emailing the owner of a found ID card also depends on it.
- Security Department interview:
  - Who would register items in Reclaim: the guards or the management office?
  - Which details do they record, and how do they check ownership?
  - Do the 6 months count from the date found (SOP) or the date posted (bulletin board)?
  - What happens to phones, laptops and bags? None appear in the posts.
  - Do they open bags?
  - May the SOP and the posts be cited in the report?
- Verification: one field per question, or combined fields?

Risks:
1. Models not chosen (high): the VLM is due 10 Jan and the dev set it needs isn't ready. Features can still be built with Qwen3-VL-4B behind the swappable interface. ADR-002 and ADR-003 are past their 24 Dec date.
2. Evaluation data barely started (high): one practice item is labelled. All 63 items are due by 31 Jan, about 2 a day, and the 18 dev items are needed first.
3. Weak deterrence on generic items (medium): few hidden attributes means few questions, so more items may fall back to staff verification.
4. AI roadmap conflicts (medium): Phase 3 plans to embed photos and Phase 4 lists image features (both contradict text-only matching). Phase 4 also leaves out model choice, extraction and verification evals.
5. Report timing (medium): Ch5 is drafted 11 to 17 Jan and sent to Dr. Alaa by 24 Jan. Ch6 waits for the test run in 1 to 7 Feb, so any delay there cuts into the last week.
6. Authentication overrun (medium): Keycloak is new to Mohammed. If F1 isn't done by 3 Jan, use a fake signed-in user and come back to it.