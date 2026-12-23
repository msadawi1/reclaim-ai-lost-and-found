# Reclaim features

- **Date:** 23 Dec 2026
- **Source:** requirements in the FYP1 report, Chapter 3. Where they conflict, `STATUS.md` wins.

Each feature is one thing a user can do, or one job the system does, that can be built and tested end to end.

| Domain | Feature | Requirements |
|---|---|---|
| **Accounts** | 1. Sign up and sign in | FR-13, FR-14, NFR-8 |
| | 2. Manage users: create staff, suspend, ban | FR-15, FR-16, UR-10 |
| **Found items** | 3. Register a found item | FR-1, UR-5 |
| | 4. Extract details from a photo | FR-2 |
| | 5. Manage item records: search, update, see status | FR-7, FR-8, UR-7, UR-9 |
| | 6. Browse found items | FR-6 |
| **Lost reports** | 7. Submit a lost report | FR-1, NFR-5, UR-1 |
| | 8. Smart suggestions | FR-3 |
| | 9. Track my reports | FR-8, UR-4 |
| | 10. Delete a report (admin) | FR-17, UR-10 |
| **Matching** | 11. Rank matches | FR-4, FR-5, NFR-4, UR-6 |
| | 12. Match email alerts | FR-10, NFR-6, UR-2 |
| **Claims** | 13. Verify ownership | FR-9, UR-3 |
| | 14. Review and hand over, including the staff email | FR-11, UR-8 |
| | 15. Direct release by staff | FR-12 |

FR-1, FR-8 and UR-10 appear more than once because each covers more than one feature.

**Apply to every feature:** NFR-1 (24/7 access), NFR-2 (claimant privacy), NFR-3 (claimant mobile app), NFR-7 (staff web dashboard).

## Not in the FYP1 requirements

- **Identity and unlock verification paths:** in `STATUS.md`; part of feature 13.
- **SOP time limits:** publish within 7 days, dispose of or donate after 6 months, keep records for 2 years. Not decided whether these are in scope. See the [Security Department SOP](security-department-sop.md).
