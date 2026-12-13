# Plan: Distribution

- Spec: specs/03-distribution/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
All distribution rules go in `lib/ration-desk.ts` inside `createRationDesk()`. Distributions are stored as an array of records (CNIC + month). `distribute()` runs four checks in order (found, eligible, not served this month, enough stock), deducts stock, records the distribution, increments the slip counter, and returns the slip string. `getPackage()` from Feature 2 is reused. The distribution page (`app/distribution/page.tsx`) is a "use client" component that persists via `localStorage`.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `lib/ration-desk.ts` | Changed | Implements `distribute()`, extends `getData()` to include distributions and slipCounter |
| `app/distribution/page.tsx` | New | CNIC input + date + Give Ration button, slip card on success, error on refusal |
| `tests/03-distribution.test.ts` | Already written | 15 tests covering R16–R21 |

## 3. Data
Distributions are stored inside the desk alongside families and stock:

```
distributions = [
  { cnic: "42101-1234567-1", month: "2026-12" },
]
slipCounter = 1  // increments after each successful distribution
```

`getData()` returns `{ families, stock, distributions, slipCounter }`.

## 4. Functions

| Function | Input | Output | Rules |
|---|---|---|---|
| `distribute(cnic, date)` | `string, string` | `Result<{ slip, package }>` | R16–R21: four checks, deduct stock, record, return slip |

### Validation order inside `distribute`
1. R16-a: look up family by CNIC — refuse "Family not found." if missing
2. R16-b/c: `family.status === "eligible"` — refuse "Family is not eligible." otherwise
3. R16-d / R21: no existing record with same CNIC + same `date.slice(0,7)` — refuse "Already received this month."
4. R19: every item `stock[item] >= pkg[item]` — refuse "Not enough stock." if any item is short
5. R17: deduct package from stock, push `{ cnic, month }` to distributions
6. R20: build slip string, increment slipCounter, return `{ ok: true, slip, package }`

### Month extraction
`month = date.slice(0, 7)` — takes `"2026-12"` from `"2026-12-14"` (no Date object, no timezone risk).

### Slip format
```
Slip #1
Name: Ahmed Khan
CNIC: 42101-*******-1
Area: Orangi
Date: 2026-12-14
Package: Small
  Flour:  10 kg
  Rice:    5 kg
  Sugar:   2 kg
  Oil:     2 L
  Daal:    2 kg
```

## 5. Screens

### `/distribution` page
- **Form:** CNIC input (placeholder `42101-1234567-1`), date input (type=date), Give Ration button
- **Success:** slip card showing all slip fields (number, name, masked CNIC, area, date, package type, quantities)
- **Failure:** error message explaining the reason

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R16-a: unregistered CNIC → refused, stock unchanged | R16-a | tests/03-distribution.test.ts |
| R16-b: review family → refused | R16-b | tests/03-distribution.test.ts |
| R16-c: not_eligible family → refused | R16-c | tests/03-distribution.test.ts |
| R16-d: second attempt same month → refused | R16-d | tests/03-distribution.test.ts |
| R16-e: next month → accepted | R16-e | tests/03-distribution.test.ts |
| R17-a: flour deducted by 10 (Small) | R17-a | tests/03-distribution.test.ts |
| R17-b: all 5 items deducted correctly | R17-b | tests/03-distribution.test.ts |
| R18-a: 4-member family → Small package in result | R18-a | tests/03-distribution.test.ts |
| R18-b: 6-member family → Large package in result | R18-b | tests/03-distribution.test.ts |
| R19-a: flour = 0 → refused, flour stays 0 | R19-a | tests/03-distribution.test.ts |
| R19-b: flour = 15, Large needs 20 → refused | R19-b | tests/03-distribution.test.ts |
| R20-a: slip contains name, masked CNIC, area, date | R20-a | tests/03-distribution.test.ts |
| R20-b: slip numbers are sequential (1, 2) | R20-b | tests/03-distribution.test.ts |
| R21-a: same month different day → refused | R21-a | tests/03-distribution.test.ts |
| R21-b: next month → accepted | R21-b | tests/03-distribution.test.ts |

## 7. Risks
- `localStorage` not available during SSR — read inside `useEffect` only.
- `getData()` now returns four keys — page must restore all of them on mount.
- `slipCounter` must be loaded from saved data, not reset to 1 on every page load.
- Month comparison uses `date.slice(0, 7)` — avoids timezone issues with the `Date` object.
- Refused distributions must not mutate stock or the distributions array at all.
