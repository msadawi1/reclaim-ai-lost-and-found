# Home screen critique: findings

Reviewed 13 Dec 2026 by an independent agent with no prior context. Score **25/40 (Acceptable)**.
Full report: `.impeccable/critique/2026-12-13T07-15-35Z__fyp2-claimant-src-app-tabs-index-tsx.md`

**My note** column: ✅ agree · ⚠️ undoes a decision you made · ❓ needs a product decision.

## Major (P1): all fixed 13 Dec

| ID | Problem | Fix | My note |
|---|---|---|---|
| ~~F1~~ ✔ | Search needs every word to match a type or place, so "black backpack" or "silver laptop" returns nothing | Ignore words that can't be searched; explain that colour and brand are hidden on purpose | ✅ |
| ~~F2~~ ✔ | Search only covers the recent list but is titled "All found items" | Search the full set, or label it honestly and link to Browse | ✅ |
| ~~F3~~ ✔ | Found-item rows look tappable but do nothing | Lead into a prefilled "Is this yours?" report, or change the copy | ✅ |
| ~~F4~~ ✔ | "Ready to collect" shows second, below the fold | Sort reports by urgency | ✅ |

## Minor (P2)

Fixed 13 Dec: F5–F7, F9–F17, F19, F23, F24. F13 went away with F5; F10 is partly fixed (staff review is now calm, but no new green); F23's found date is pending confirmation against FR-4.

| ID | Problem | Fix | My note |
|---|---|---|---|
| ~~F5~~ ✔ | Inbox and Profile are in both the header and the tabs | Remove the header buttons | ✅ ⚠️ |
| ~~F6~~ ✔ | Greeting takes ~90px and says nothing useful | Remove it or cut it to one line | ⚠️ |
| ~~F7~~ ✔ | "Nearly back with you" is shown before staff can still reject | "Security is reviewing your claim" | ✅ |
| F8 | "You're almost there" is shown at step 2 of 4 | "Finish verifying your {item}" | ✅ |
| ~~F9~~ ✔ | "Details released", "Details unlocked" and "unlock" are three names for one state | Use "Details unlocked" everywhere | ✅ |
| ~~F10~~ ✔ | Matched, waiting and ready cards all use the same indigo band | Give the ready card its own look; make the waiting card calmer | ⚠️ |
| ~~F11~~ ✔ | Dark mode: card text is 4.4:1, the green label 3.2:1 (too low to read comfortably) | Darker band; white label, green only on the dot | ✅ |
| ~~F12~~ ✔ | Future-step outlines are nearly invisible (1.75:1 in dark mode) | Raise their opacity to 50% or more | ✅ |
| ~~F13~~ ✔ | Dark mode: badge text is 2.8:1 | Use a darker red | ✅ |
| ~~F14~~ ✔ | The bright indigo bands glare in dark mode | Use a darker band in dark mode | ✅ |
| ~~F15~~ ✔ | "Review matches" and the footer row both just open the report | Make the whole card tappable; send the button to the matches | ✅ |
| ~~F16~~ ✔ | The report number is styled more strongly than the item name | Make the item name the card's main label | ✅ |
| ~~F17~~ ✔ | "Bring your student ID" leaves out staff | "Bring your MMU ID" | ✅ |
| F18 | Opening hours are static: no "open now", no collect-by date | Show open/closed status; add a collect-by date if one exists | ❓ |
| ~~F19~~ ✔ | Android back button exits the app during search | Make back cancel the search | ✅ |
| F20 | The animated placeholder never says what is searched | Use a static "Search found items" | ⚠️ (wording fix enough) |
| F21 | Search mode duplicates the Browse tab | Send search to Browse instead | ⚠️ disagree |
| ~~F23~~ ✔ | Found items show no date | Add a relative date like "2 days ago" | ❓ |
| ~~F24~~ ✔ | Screen readers hear "Review matches" without the item name | Include the item in the button's spoken label | ✅ |
| F36 | Empty search suggests reporting an item already reported | Point to the existing report instead | ✅ |

## Polish (P3)

F22 was resolved by the F3 copy change.

| ID | Problem | Fix |
|---|---|---|
| ~~F22~~ ✔ | The "Verify it's yours…" line appears twice | Keep it on the match card only |
| F25 | Screen readers don't hear the result count | Announce the count when it changes |
| F26 | Red badge used for good news | Use the indigo accent for the badge |
| F27 | The sparkle reads as an "AI magic" cliché ⚠️ | Use a neutral icon |
| F28 | "2 found items" is ambiguous | "2 results" |
| F29 | Loading placeholder doesn't match the card's shape | Shape it like a report card |
| F30 | No "last updated" time | Show "Updated 2 min ago" |
| F31 | "Cancel" is an iOS pattern; Android expects a back arrow | Use a back arrow on Android |
| F32 | "Report" tab could be read as a noun ("my report") | "Report lost" |
| F33 | How-it-works steps only show before the first report | Add a "How claiming works" link |
| F34 | The placeholder "R" logo looks like a template | Text-only wordmark until there's a real logo |
| F35 | A failed refresh hides data that already loaded | Keep the data and show a "couldn't refresh" banner |

## Strengths

- Hidden details are enforced by the data model itself, not left to discipline.
- Each report card leads with its status and has one clear action.
- Every screen state is covered: loading, error, first use, empty search.
