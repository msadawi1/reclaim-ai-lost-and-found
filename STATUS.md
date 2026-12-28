Current Status (last updated: 23 Dec 2026)

Phase: FYP 2, full system implementation + FYP 2 report.
FYP 1 interim report submitted July 2026 (uploaded PDF).

Deadlines:

FYP 2 final report submission: 15 Feb 2027 (the AI roadmap says 14 Feb; confirm which)
FYP 2 presentation / demo: TBD, confirm with supervisor

Scope (locked 2 Dec 2026): the full system, not a mock prototype.

Claimant mobile app, staff web dashboard, admin console
VLM attribute extraction from found-item photos
Semantic matching of lost-item text against extracted attributes (embeddings + pgvector)
Attribute-based verification sessions (questions from hidden attributes)
Email notifications

Tech stack:

Database: PostgreSQL + pgvector (planned in FYP 1 Ch5)
Claimant app: React Native (planned in FYP 1 Ch5)
Staff/admin web: Next.js (FYP 1 Ch5 planned React; Next.js is built on React)
Backend framework: FastAPI
AI models: not yet chosen (see AI module design)
Hosting: TBD

Build order (23 Dec 2026): features are built one at a time, end to end, in the order set in [`ROADMAP.md`](ROADMAP.md). This replaces the layer-by-layer order from the 13 Dec roadmap board. Next: F1, sign up and sign in.

Work outside the feature roadmap:

- Design direction (done)
- Attribute schema (locked 15 Dec)
- Evaluation dataset (in parallel with the features)
- Evaluate and improve the AI modules (time-boxed loop)
- System testing
- UAT with the Security Department

The report is written alongside the build.

AI module design (15 Dec 2026, model types decided, specific models not chosen):

Extraction: item cropping (detector) + VLM, producing structured JSON in the schema below. Falls back to the full photo when the detector finds nothing. Use an open-vocabulary detector, because a fixed-class detector misses campus items.
Justification: extraction is open-vocabulary structured generation. Only a VLM meets all six needs: structured output, free text, binding attributes to the right object, reading text, zero-shot use and bad-photo robustness. A CNN classifier outputs fixed labels only, CLIP gives scores and binds attributes poorly, and captioning gives unstructured text.
Known costs: hallucinated marks (capped at 4, staff review every extraction), weak on colour and material, needs a GPU.
Matching: embedding model + pgvector similarity.
Suggestion: LLM.
Verification: LLM generates multiple-choice questions; answers are compared deterministically.
Questions come only from hidden fields, never public ones.
Distractors are drawn from other records in the same category, with near-synonyms filtered out by embedding similarity.
Every question has an "I don't remember" option, scored neutrally.
The number of questions depends on the item's hidden attributes (5–10 where possible, minimum 3 per FYP 1). Items below the minimum go to staff for in-person verification.
The pass threshold allows one or two mistakes rather than requiring all correct.
Deterrence is evaluated and tuned if it isn't good enough.
Change from the prototype (open-ended questions): justify it in Ch5.

Attribute schema (locked 15 Dec 2026):

python
Category = [  # confirmed 23 Dec 2026 against FYP 1 Figure 3.1
    "phone", "laptop", "tablet", "earbuds", "charger_cable",
    "power_bank", "bag", "wallet_purse", "water_bottle", "id_card", "access_card", "keys", "other",
]

Colour = [  # normalise other names: navy->blue, gold->yellow, chrome->silver
    "red", "orange", "yellow", "green", "teal", "blue", "purple", "pink",
    "black", "white", "grey", "brown", "beige", "silver",
]

VerificationPath = [
    "attribute",  # normal flow: hidden attributes generate questions
    "identity",   # ID documents, named items, containers holding an ID
    "unlock",     # lockable devices: matching, then unlock at counter
]

MarkType   = ["sticker", "dent", "scratch", "writing", "keychain", "contents", "other"]
MarkSource = ["vlm", "staff"]

FoundItemRecord = {
    "item_id": str,
    "verification_path": VerificationPath,
    "public": {                      # shown in ranked list, never used for questions
        "category": Category,
        "primary_colour": Colour,
        "secondary_colour": Colour | None,
    },
    "hidden": {                      # withheld until verification; all used for matching
        "brand": str | None,         # free text
        "material": str | None,      # free text, peripheral weight
        "size": str | None,          # free text, peripheral weight
        "shape": str | None,         # free text, peripheral weight
        "distinctive_marks": [       # max 4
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

Notes on the schema:

Container contents are logged by staff as marks of type contents, with source: staff.
Free-text fields are scored by an LLM judge during evaluation.
The public listing title is built from public fields only, e.g. "Black and Red Water Bottle".

Evaluation dataset design (13 Dec 2026):

2×2 matrix: photo quality (good vs bad: poor light, clutter or blur) × item distinctiveness (distinctive vs generic)
30 distinctive + 30 generic items, each photographed twice (good and bad): 60 items, 120 photos. Each bad photo is tagged dark, cluttered or blurry.
Two lost-item descriptions per item (specific and vague), ideally written by someone other than Mohammed
Open-source sets only for stress-testing extraction and choosing models, not for the final evaluation
Planned measurements: extraction accuracy per attribute and condition, matching (correct item in the top few), suggestions (rank improvement after answers), deterrence (impostors blocked vs owners passed)

Key decisions on record:

Matching compares lost-item text against VLM-extracted attributes, never raw image-to-image similarity.
The found-item photo and hidden attributes stay hidden until the claimant passes verification; staff approve every handover.
Three roles: Claimant, Staff officer, Administrator (one oversight account).
Supervisor feedback: no numeric speed targets in NFRs.

Deviations from FYP 1 to justify in the FYP 2 report:

FR-4: colour is now public in the ranked list (FYP 1 withheld it). Justification: it helps claimants tell apart candidates of the same type, and it is never used for verification questions.
Identity-based verification path for named, identity and lockable items (not in FYP 1).
Container contents captured by staff for items without an ID (not in FYP 1).
Item cropping added before VLM extraction (not in FYP 1).
Verification questions are multiple choice with deterministic scoring.

Open questions:

FYP 2 presentation date.
Updated Gantt chart.
Security Department interview: what they record, their most common items, whether they open bags.
Verification: one field per question, or combined fields?

Risks:

Models not chosen (medium): model types are decided, but extraction, matching and verification work is blocked until specific models are chosen.
Weak deterrence on generic items (medium): few hidden attributes means few questions, so more items may fall back to staff verification.
AI roadmap conflicts (medium): Phase 3 plans to embed photos (contradicts text-only matching), and verification sits in the post-February backlog although Objective 4 needs it now.
Report timing (medium): the roadmap leaves only Feb 1–14 for writing; write Ch5 during the build instead.