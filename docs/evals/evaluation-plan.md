# Reclaim: AI evaluation plan

Last updated: 31 Dec 2026

This file says **what** we evaluate, **how** we score it and **which models** we compare. Results go in `results.md`. When a model is chosen, the choice gets its own ADR.

The evals have two purposes:

1. **Choose a model for each AI job**, using the dev set.
2. **Show that Reclaim works** (FYP 2 report, Chapter 6), using the final test set.

## 1. The evals

| # | Eval | Measure | What it decides | Status |
|---|---|---|---|---|
| 1 | VLM, public fields | Accuracy per field | Which VLM | Designed |
| 2 | VLM, hidden fields | Precision, recall, F0.5 | Which VLM | Designed |
| 3 | LLM judge | Agreement with about 50 hand-graded pairs | Whether its scores can be trusted | Rubric written |
| 4 | Cropping | Evals 1 and 2 with no crop, hand crop, detector | Whether a detector is needed (ADR-002) | Outline |
| 5 | Matching | How often the right item ranks first, for specific and vague descriptions | Which embedding model | Outline |
| 6 | Near-synonym filter | Same or different on about 40 pairs | How wrong answer options are filtered | Outline |
| 7 | Suggestions | Rank improvement after the claimant answers | LLM or templates | Outline |
| 8 | Verification questions | Leaked or unanswerable questions | LLM or templates | Outline |
| 9 | Verification overall | Impostors blocked, owners passed | Whether deterrence works | Outline |

Response time is recorded on every run, with no numeric target. User feedback comes from UAT, not from these evals.

### LLM Judge
- It judgest the VLM's output. Before it is run using the rubrics (See 3.1), we need to verify it can be trusted.

To verify, give the LLM:
1. VLM's output
2. Our label

And decide whether its judgement is right.
- Two possible reasons when its disagrees with the human judge:
1. The rubrics are unclear to the model: Add a rule or example to the rubric
2. The judge is weak: Better prompt, or another model

In the first case, keep tailoring the rubrics 


## 2. Decisions

### Decided (29 Dec 2026)

| # | Decision | Why |
|---|---|---|
| D1 | A wrong hidden detail is worse than a missing one | Verification questions come from hidden details. A wrong one can fail a real owner, while a missing one only removes a question |
| D2 | Use F0.5, not F1 | F1 treats precision and recall as equal. Recall still counts, because staff are more likely to spot an invented mark than a missing one |
| D3 | Score public and hidden fields differently | Only hidden fields create questions. Public fields affect matching and the listing |
| D4 | Grade a mark in parts: type, location, description | A mark can be half right, and the parts show what to fix |
| D5 | An LLM judge grades free text, not an embedding model | In a 6-pair check with Qwen3-Embedding-0.6B and all-MiniLM-L6-v2, every opposite pair ("at the bottom" / "at the top") scored higher than every true match |
| D6 | Details the label doesn't mention are marked "review", not wrong | The label may be the one that is wrong. The photo is the truth |
| D7 | Factory text and logos count as marks, with type `print` | An impostor only sees the category, name and colours, so couldn't guess them. Unique marks still go first |
| D8 | `material` is a fixed list of everyday words | An owner says "metal", not "stainless steel", and a photo can't prove the difference |

### Proposed (not confirmed yet)

| # | Proposal | Why |
|---|---|---|
| P1 | Lock all models by 17 Jan 2027 | Leaves time to build and write the report |
| P2 | Keep the detector and the LLM only if they beat the simpler option | Fewer models to host and explain |
| P3 | Staff confirm marks one by one | D2 assumes staff really check |
| P4 | Add text-only lookalike records to the matching test | 45 items over 9 categories is too easy |
| P5 | Keep a separate dev set for choosing models, and run the test set only once | Reporting on the items used to choose a model makes the scores look better than they are. Sizes are in section 4 |
| P6 | Review contradictions too, not only added details | The label can be wrong there as well: the first watch label said "shark", but the photo shows a marlin or swordfish |

## 3. Scoring extraction

| Fields | Metric | Graded by |
|---|---|---|
| **Public:** category, colours | Accuracy per field | Code |
| **Public:** item name | Accuracy | LLM judge |
| **Hidden:** brand, material, mark type | Precision, recall, F0.5 | Code (brand ignores capitals) |
| **Hidden:** size, shape, mark location, mark description | Precision, recall, F0.5 | LLM judge |

```text
Precision = correct details / details the model reported
Recall    = correct details / details in the label
F0.5      = 1.25 x P x R / (0.25 x P + R)
```

How one hidden field counts. **Review** cases get no score until someone has checked the photo.

| Label | Model | First step | Result | Precision | Recall |
|---|---|---|---|---|---|
| Casio | Casio | Count it | Found | correct | correct |
| Casio | `null` | Count it | Missed | not affected | miss |
| `null` | `null` | Nothing to count | | not affected | not affected |
| `null` | Seiko | **Review** | Photo shows Seiko: fix the label | correct | correct |
| | | | Photo doesn't show it: invented | error | not affected |
| Casio | Seiko | **Review** | Photo shows Casio: the model is wrong | error | miss |
| | | | Photo shows Seiko: fix the label | correct | correct |

**Marks** need two steps:

1. **Pair them.** the marks a model reports are in a list of items, we first need to know to which of our labels to pairt it with
2. **Grade the parts.** Report accuracy for type, location and description separately.

### Rubric for "same"

Two texts are the **same** if:

1. the real owner, looking at their item, would say yes to both, **and**
2. the model's text can't always be true:
   - a location must not fit every item in that category ("on the bottle")
   - a description must not fit every mark of that type ("a sticker")

| Label | Model | Verdict |
|---|---|---|
| at the bottom | near the base | Same |
| on the left side of the lid | on the lid | Same (vaguer, still true) |
| on the left side of the lid | on the bottle | Different (always true) |
| red sticker with a cat | red sticker with a dog | Review (contradicts the label) |
| red sticker with a cat | round red sticker with a cat | Review (adds a detail) |

**Review** covers two cases: the model **adds** something the label doesn't mention, or it **contradicts** the label. In both, the photo decides:

- **The model is right:** fix the label and **rescore every model**.
- **The model is wrong:** the verdict becomes "different" and counts as an error.

## 4. Datasets

9 of the 11 categories are tested: `device`, `electronic_accessory`, `wallet`, `bag`, `clothing`, `watch`, `water_bottle`, `keys` and `other`. `id_card` and `access_card` are left out. The full list is in `STATUS.md`.

| Set | Size | Used for |
|---|---|---|
| **Dev** | 18 items (each category gets 2 different items), 36 photos | Comparing models and prompts. Mistakes are fine here |
| **Test** | 45 items (each category gets 5 different items), 90 photos | Chapter 6 results. Run once, after the models are locked |

- Total: 63 items and 126 photos.
- Each item is photographed twice, once well and once badly.
- Mix the kinds of item inside `device` and `electronic_accessory`, because each holds very different items.
- Dev and test items never overlap.
- Write the label from the photo, **before** running any model.
- Use `null` for anything the photo doesn't show.
- Each item needs two lost-item descriptions, one specific and one vague, ideally written by someone else.
- Use original photos, not screenshots, with no names or IDs visible.

## 5. Models

This shortlist is proposed. No model has been chosen yet.

| Job | Candidate | Why it's on the list | Tested |
|---|---|---|---|
| **VLM** | Qwen3-VL-4B | Prototype model, so it's the baseline | 1 practice photo |
| | Qwen3.5-4B | Newer, and one model could cover both VLM and LLM jobs | No |
| | One strong hosted model (TBD) | Ceiling: shows whether mistakes come from model size or from our prompt | No |
| **Embedding** | Keyword search | Floor: embeddings must beat it | No |
| | SBERT (all-MiniLM-L6-v2) | Named in the FYP 1 report | Only the 6-pair check |
| | Qwen3-Embedding-0.6B | Prototype model | Only the 6-pair check |
| **LLM** | Fixed templates | Floor: can't leak or invent anything | No |
| | Qwen3.5-4B | Could be shared with the VLM job | No |
| **Detector** | No crop, then hand crop | If a perfect crop doesn't help, no detector will | No |
| | Grounding DINO | Apache 2.0. YOLOE is AGPL-3.0, which would require publishing our source code | No |
| **Judge** | TBD | Must be from a different model family than the VLM, so it isn't grading itself | No |

### Model Temperature

| Job                        | Temperature  | Why                                                          |
| -------------------------- | ------------ | ------------------------------------------------------------ |
| **VLM extraction (dev & prod)**         | **0**        | It's reading facts from a photo, so there's one right answer |
| **LLM judge**              | **0**        | The same pair should always get the same verdict             |
| **Verification questions (prod)** | **0 or low** | They must stick to the item's details                        |
| **Embeddings model** | **N/A** | Outputs numbers                        |