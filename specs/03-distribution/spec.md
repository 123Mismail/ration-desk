# Spec: Distribution Day

- Feature: 03 Distribution
- Status: Draft

> A spec says WHAT and WHY. No code, file names or libraries.

## 1. Goal
On distribution day, volunteers give ration packages to eligible families by entering a CNIC and a date. The system must refuse any distribution that cannot go ahead — wrong CNIC, ineligible status, already received this month, or not enough stock — and explain exactly why. When a distribution succeeds, stock is deducted and a printed slip is produced so the family has a record.

## 2. User stories
- As a volunteer, I want to enter a CNIC and date and give a ration, so that the family gets their package quickly.
- As a volunteer, I want the system to refuse with a clear reason when a distribution cannot go ahead, so that I know what to do next.
- As a volunteer, I want a printed slip after each successful distribution, so that the family has proof of receipt.
- As a volunteer, I want stock to be updated automatically after each ration is given, so that the stock count is always accurate.

## 3. Rules
- R16: The volunteer enters a CNIC and a date (format YYYY-MM-DD). The system looks up the family.
  - If the CNIC is not registered, refuse with "Family not found."
  - If the family status is `review` or `not_eligible`, refuse with "Family is not eligible."
  - If the family has already received a ration in the same calendar month (same YYYY-MM), refuse with "Already received this month."
  - If any item in the package would go below 0, refuse with "Not enough stock."
- R17: If all checks pass, deduct the full package from stock and record the distribution (CNIC + date).
- R18: The package given depends on family size: 1–4 members → Small, 5+ members → Large (same as R13).
- R19: Stock can never go below 0 as a result of distribution (this enforces R15 for the distribute path).
- R20: After a successful distribution, produce a slip containing: slip number (sequential, starting at 1), family name, masked CNIC, area, date, package type (Small / Large), and the quantity of each of the 5 items.
- R21: A family can receive at most one ration per calendar month. The month is taken from the date the volunteer enters, not the system clock.

## 4. Acceptance criteria

### R16 — Refusal reasons
- R16-a: Given CNIC "99999-9999999-9" is not registered, when distribute is called, then it is refused with an error and no stock changes.
- R16-b: Given a family with status `review`, when distribute is called, then it is refused with an error and no stock changes.
- R16-c: Given a family with status `not_eligible`, when distribute is called, then it is refused with an error and no stock changes.
- R16-d: Given a family already distributed to in 2026-12, when distribute is called again with any date in 2026-12, then it is refused with "Already received this month."
- R16-e: Given a family distributed to in 2026-12, when distribute is called with a date in 2027-01, then it is accepted (new month).

### R17 — Stock is deducted
- R17-a: Given flour = 50 and a Small-package family, when distribute succeeds, then flour = 40 (deducted by 10).
- R17-b: Given a successful distribution, when getStock is called, then all 5 items are reduced by the correct package amounts.

### R18 — Package size follows family members
- R18-a: Given a family of 4 (Small), when distribute succeeds, the slip package contains flour 10, rice 5, sugar 2, oil 2, daal 2.
- R18-b: Given a family of 5 (Large), when distribute succeeds, the slip package contains flour 20, rice 10, sugar 4, oil 4, daal 4.

### R19 — Stock never goes below 0
- R19-a: Given flour = 0, when distribute is called for a family needing flour, then it is refused and flour stays at 0.
- R19-b: Given flour = 15 and a Large-package family (needs flour 20), when distribute is called, then it is refused and stock is unchanged.

### R20 — Slip contents
- R20-a: Given a successful distribution, the result contains a slip with the family name, masked CNIC, area, date, and quantities for all 5 items.
- R20-b: Given two successful distributions, the first slip has slip number 1 and the second has slip number 2.

### R21 — One ration per calendar month
- R21-a: Given a family served on 2026-12-01, when distribute is called on 2026-12-31 (same month), then it is refused.
- R21-b: Given a family served on 2026-12-31, when distribute is called on 2027-01-01 (next month), then it is accepted.

## 5. Edge cases
- CNIC not in system: refused immediately (R16-a).
- Family status `review`: refused — only `eligible` families receive rations.
- Family status `not_eligible`: refused.
- Already served this month, different day: still refused (R21-a).
- Next calendar month, same family: allowed (R16-e, R21-b).
- Stock exactly equal to package amount: allowed — stock goes to 0, not below.
- Stock one unit below package amount: refused (R19-b).
- Slip number is sequential across all distributions in the desk, starting at 1.

## 6. Not included
- Editing or cancelling a distribution after it is recorded.
- Distributing to `review` families even with supervisor approval (future feature).
- Partial distributions (a family gets some items but not all).
- Date validation beyond format — volunteers are trusted to enter correct dates.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What counts as "same month"? | Same YYYY-MM from the date string the volunteer enters. |
| Can a `review` family receive a ration? | No. Only `eligible` families. |
| What if stock is exactly enough (goes to 0)? | Allow it — 0 is not below 0. |
| What if only one item is short? | Refuse the whole distribution — it must be all or nothing. |
| Does the slip number reset each month? | No. It is a running counter for the whole desk. |

## 8. Change log
- v1 (2026-12-14): first version
