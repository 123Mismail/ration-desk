# Spec: Monthly Report

- Feature: 04 Report
- Status: Draft

> A spec says WHAT and WHY. No code, file names or libraries.

## 1. Goal
Supervisors need to see a summary of each month's distribution activity — how many families were served, how much stock was used, which areas were active, and which eligible families were missed. A CSV download lets them share the report outside the system. This gives supervisors the information they need to plan the next distribution and follow up with families who were not reached.

## 2. User stories
- As a supervisor, I want to pick a month and see how many families received rations, so that I know the scale of that month's distribution.
- As a supervisor, I want to see families served broken down by area, so that I can see which neighbourhoods were covered.
- As a supervisor, I want to see total stock used for each item, so that I can plan future procurement.
- As a supervisor, I want to see which eligible families were NOT served that month, so that I can follow up with them.
- As a supervisor, I want to download the report as a CSV file, so that I can share it with others.

## 3. Rules
- R22: `getMonthlyReport(month)` takes a month string in YYYY-MM format and returns a report object with four fields: `familiesServed`, `byArea`, `stockUsed`, `notServed`.
- R23: `familiesServed` is the count of distinct families (by CNIC) who received a ration in that month.
- R24: `byArea` is a count per area of families served in that month. All 5 areas must always be present, even if the count is 0.
- R25: `stockUsed` is the total of each item given out in that month across all distributions. All 5 items must always be present, even if the amount is 0.
- R26: `notServed` is the list of CNICs of eligible families who did NOT receive a ration in that month, in the order they were registered.

## 4. Acceptance criteria

### R22 — Report structure
- R22-a: Given a month with no distributions, when getMonthlyReport("2026-12") is called, then it returns an object with familiesServed = 0, byArea with all 5 areas at 0, stockUsed with all 5 items at 0, and notServed listing all eligible families.
- R22-b: Given a valid month string "2026-12", when getMonthlyReport is called, then it returns without error.

### R23 — Families served count
- R23-a: Given 2 families served in 2026-12, when getMonthlyReport("2026-12") is called, then familiesServed = 2.
- R23-b: Given a family served in 2026-11 and another in 2026-12, when getMonthlyReport("2026-12") is called, then familiesServed = 1 (only the December one counts).

### R24 — By area breakdown
- R24-a: Given one family from Orangi served in 2026-12, when getMonthlyReport("2026-12") is called, then byArea.Orangi = 1 and all other areas = 0.
- R24-b: Given no families served in 2026-12, when getMonthlyReport("2026-12") is called, then all 5 areas are present with value 0.

### R25 — Stock used
- R25-a: Given one Small-package family served in 2026-12, when getMonthlyReport("2026-12") is called, then stockUsed = { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 }.
- R25-b: Given one Large-package family served in 2026-12, when getMonthlyReport("2026-12") is called, then stockUsed = { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 }.
- R25-c: Given two Small-package families served in 2026-12, when getMonthlyReport("2026-12") is called, then stockUsed.flour = 20 (10 + 10).
- R25-d: Given no distributions in 2026-12, when getMonthlyReport("2026-12") is called, then all 5 items are present with value 0.

### R26 — Not served list
- R26-a: Given an eligible family not served in 2026-12, when getMonthlyReport("2026-12") is called, then their CNIC is in notServed.
- R26-b: Given an eligible family served in 2026-12, when getMonthlyReport("2026-12") is called, then their CNIC is NOT in notServed.
- R26-c: Given a not_eligible family not served in 2026-12, when getMonthlyReport("2026-12") is called, then their CNIC is NOT in notServed (only eligible families count).
- R26-d: Given two eligible families registered in order A then B, both not served in 2026-12, then notServed = [A's CNIC, B's CNIC] (registration order preserved).

## 5. Edge cases
- Month with no distributions at all: all counts are 0, notServed lists all eligible families.
- Month string for a future month: returns empty report (no distributions yet).
- Family served in a different month: not counted in the requested month's report.
- `review` and `not_eligible` families are never in notServed — only `eligible` families.
- notServed order matches registration order, not alphabetical.

## 6. Not included
- Filtering the report by area or status.
- Comparing two months side by side.
- Automatic scheduling or sending of the report.
- Editing or adjusting the report.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Does byArea include areas with 0 served? | Yes, all 5 areas must always appear. |
| Does stockUsed include items with 0 used? | Yes, all 5 items must always appear. |
| Which families appear in notServed? | Only eligible families who were not served in that month. |
| What order is notServed in? | The order the families were registered, oldest first. |
| What format is the month input? | YYYY-MM, like "2026-12". |

## 8. Change log
- v1 (2026-12-14): first version
