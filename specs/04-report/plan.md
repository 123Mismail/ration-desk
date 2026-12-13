# Plan: Monthly Report

- Spec: specs/04-report/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
`getMonthlyReport(month)` is implemented in `lib/ration-desk.ts` inside `createRationDesk()`. It reads from `distributions` (already stored in Feature 3) and `families` to calculate the four report fields. No new data needs to be stored. The report page (`app/report/page.tsx`) is a "use client" component with a month picker that calls `getMonthlyReport` and renders the results. A CSV download button builds the CSV string on the client and triggers a file download via a Blob URL.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `lib/ration-desk.ts` | Changed | Implements `getMonthlyReport(month)` |
| `app/report/page.tsx` | New | Month picker, report tables, CSV download button |
| `tests/04-report.test.ts` | Already written | 14 tests covering R22–R26 |

## 3. Data
No new data stored. `getMonthlyReport` reads from existing data:
- `distributions` — array of `{ cnic, month }` from Feature 3
- `families` — array of registered families with status

## 4. Functions

| Function | Input | Output | Rules |
|---|---|---|---|
| `getMonthlyReport(month)` | `string` ("2026-12") | `MonthlyReport` | R22–R26: count served, by area, stock used, not served |

### Logic inside `getMonthlyReport`
1. Filter distributions to those where `d.month === month` → `servedThisMonth`
2. R23: `familiesServed = servedThisMonth.length`
3. R24: for each served CNIC, look up the family, increment `byArea[family.area]`. All 5 areas start at 0.
4. R25: for each served CNIC, look up the family, add `getPackage(family.members)` to `stockUsed`. All 5 items start at 0.
5. R26: `notServed` = CNICs of `eligible` families whose CNIC is not in `servedThisMonth`, in registration order.

## 5. Screens

### `/report` page
- **Month picker:** input type=month (YYYY-MM), defaults to current month
- **Summary card:** Families Served count
- **By area table:** Area | Families Served (all 5 rows always shown)
- **Stock used table:** Item | Amount | Unit (all 5 rows always shown)
- **Not served list:** table of CNIC (masked) + Name for each eligible family not served
- **Download CSV button:** triggers download of a CSV file with all report data

### CSV format
```
Month,2026-12
Families Served,2

By Area
Area,Families Served
Naya Nazimabad,0
Orangi,1
...

Stock Used
Item,Amount,Unit
Flour,10,kg
...

Not Served (Eligible Families)
CNIC,Name
42101-*******-1,Ahmed Khan
...
```

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R22-a: empty month → all zeros, notServed has eligible families | R22-a | tests/04-report.test.ts |
| R22-b: valid month → no error | R22-b | tests/04-report.test.ts |
| R23-a: 2 served → familiesServed = 2 | R23-a | tests/04-report.test.ts |
| R23-b: family in Nov, one in Dec → Dec report = 1 | R23-b | tests/04-report.test.ts |
| R24-a: Orangi family served → byArea.Orangi = 1 | R24-a | tests/04-report.test.ts |
| R24-b: no distributions → all 5 areas at 0 | R24-b | tests/04-report.test.ts |
| R25-a: Small package → correct stockUsed | R25-a | tests/04-report.test.ts |
| R25-b: Large package → correct stockUsed | R25-b | tests/04-report.test.ts |
| R25-c: two Small families → stockUsed.flour = 20 | R25-c | tests/04-report.test.ts |
| R25-d: no distributions → all 5 items at 0 | R25-d | tests/04-report.test.ts |
| R26-a: eligible not served → in notServed | R26-a | tests/04-report.test.ts |
| R26-b: eligible served → NOT in notServed | R26-b | tests/04-report.test.ts |
| R26-c: not_eligible not served → NOT in notServed | R26-c | tests/04-report.test.ts |
| R26-d: two not-served → registration order preserved | R26-d | tests/04-report.test.ts |

## 7. Risks
- `localStorage` not available during SSR — read inside `useEffect` only.
- CSV download uses `URL.createObjectURL` — must only run in the browser, not during SSR.
- `getMonthlyReport` must never mutate stored data — build fresh objects each call.
- `byArea` and `stockUsed` must always include all 5 keys even when empty — initialise them before iterating.
