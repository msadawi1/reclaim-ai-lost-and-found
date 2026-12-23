# MMU Security Department SOP: Lost and Found

- **Document:** MMU/SECD/SOP/01, version 4.1, 2 Jan 2020 (sections 9–13 are still marked version 4.0, 14 Sep 2018)
- **Status:** Pending review

The "Summary" and "Unclear or missing in the SOP" sections are notes and are not part of the SOP.

## Summary

Anyone who finds an item on campus hands it to the Security Control Room. Guards record it in a paper logbook, label it, and pass it to the Security Department Management Office (SMO). SMO records it again, stores it, and publishes it on the Bulletin Board within 7 days of the date it was found. The owner claims it from SMO. Items unclaimed after 6 months are disposed of or donated.

## Purpose and scope

The SOP covers any lost and found item within the MMU compound. It aims to ensure that:

1. Lost and found items are properly recorded.
2. Items are kept safely before being handed to the Security Department management officer.
3. Owners get their items back in proper condition.
4. Finders can give detailed information about the items they found.

## Abbreviations

| Term | Meaning |
|---|---|
| SECD | Security Department |
| SGO | Security Guard Outsource |
| SGI | Security Guard In-house |
| AM | Assistant Manager |
| HOD | Head of Department |
| SMO | Security Department Management Office |

## Business rules

1. **Disposal:** all items unclaimed for more than 6 months from the date found are disposed of or donated.
2. **Publishing:** items are published on the Bulletin Board within 7 days of the date found.

## Process flow

```mermaid
flowchart TD
    subgraph finder["Finder: student, staff or visitor"]
        start([Start]) --> handover["Step 1: Hand item to Security Control Room"]
    end

    subgraph guards["Security guards: SGO and SGI"]
        record["Step 2: Record in logbook and label item"] --> secure["Step 3: Keep item secure and pass to SMO"]
    end

    subgraph smo["Security Management Office: SMO"]
        store["Step 4: Record in book and store item"] --> publish["Step 5: Publish on Bulletin Board within 7 days of date found"]
        publish --> claimed{"Step 6: Claimed by owner?"}
        claimed -->|Yes| release["Hand item to owner"]
        claimed -->|No, after 6 months| dispose["Step 7: Dispose of or donate item"]
    end

    handover --> record
    secure --> store
    release --> finish([End])
    dispose --> finish
```

## Procedure

| Step | What happens | Person in charge | Records |
|---|---|---|---|
| 1 | Staff, student or visitor hands the found item to the Security Control Room | SGO, SGI | Logbook, tagging label |
| 2 | The item is recorded in the Lost & Found Logbook and labelled | SGO, SGI | Logbook, tagging label |
| 3 | The item is kept secure until it is handed to SMO | SGO, SGI, SMO | Logbook, tagging label |
| 4 | SMO records the item in the book and stores it in the cabinet or store | SMO | None |
| 5 | SMO publishes the item on the Bulletin Board within 7 days of the date found | SMO | Bulletin Board |
| 6 | The owner claims the item | SMO | Logbook, tagging label |
| 7 | Items unclaimed after 6 months are disposed of | SMO | Logbook, tagging label |

The process starts with the Lost & Found Logbook and ends with the completed logbook.

## Responsibilities

| Party | Responsibilities |
|---|---|
| SGO | Check, record and tag items properly. Hand items over to the correct owner. |
| SGI | Make sure SGO records and tags items correctly, and hands them over to the owner correctly. |
| SMO | Receive and record items from "SA". Make sure items are handed over to the owner correctly. Prepare the report and list of unclaimed items for disposal. |

## Needs and expectations of interested parties

| Party | Need or expectation | Fulfilled by |
|---|---|---|
| Building owner | Monitor and lock all rooms that belong to them | SECD |
| Staff | Lock their personal rooms | SECD |
| Students | Take care of their personal belongings | SECD |

## Process measurement

| Activity | Definition | Target | If it fails | Monitored by |
|---|---|---|---|---|
| Recording and labelling items (SGO, SGI) | Record and properly tag or label items | 100% of information and data is accurate | Double-check all items | AM, Melaka/Cyberjaya, monthly |
| Disposing of unclaimed items after 6 months | List all items unclaimed after 6 months and form a committee | 100% of items unclaimed after 6 months are disposed of | Update every 6 months | AM, Melaka/Cyberjaya, monthly |

## Records

The logbook is kept for 2 years by SECD.

## Document control

| Role | Holder |
|---|---|
| Document approval | Head of Security Department |
| Quality manager | Assistant Manager, Cyberjaya |
| Process owner | Assistant Manager, Cyberjaya |
| Document controller | Clerk, Cyberjaya |

| Version | Date | Change | DCR no. |
|---|---|---|---|
| 1.0 | 2 Nov 2015 | New SOP registered | SECD/2015/01 |
| 2.0 | 6 Jun 2016 | Updated SOP | SECD/2016/01 |
| 3.0 | 1 Oct 2016 | Updated SOP | SECD/2016/02 |
| 4.0 | 14 Sep 2018 | New SOP format (all pages) | SECD/2018/01 |
| 4.1 | 2 Jan 2020 | Updated process profile | SECD/2020/01 |

## Unclear or missing in the SOP

**Not covered**

- How staff check that a claimant is the real owner. It only says to hand items over "correctly".
- What to do when someone reports a lost item.
- Which details to record about an item, and whether to photograph it.
- Special handling for valuables, ID cards, or bags that need opening.
- How the disposal committee chooses between disposal and donation.

**Unclear**

- "SA" hands items to SMO but is never defined. It probably means the security guards.
- "SSGI" appears once as a person in charge in step 2. It is probably a typo for SGI.
- The flowchart shows only SGI recording items, while the procedure table says SGO and SGI.
- The responsibilities say to list unclaimed items "within 6 months", while the rest of the SOP says after 6 months.
- The definitions and references sections are empty.
