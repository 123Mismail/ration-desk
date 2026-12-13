# Tasks: Families

- Plan: specs/01-families/plan.md

> Each task takes 30 minutes or less. Tests were written before code. Tick [x] only when the check passes.

## Already done
- [x] 0: Write tests for R1–R10 | Files: tests/01-families.test.ts | Done when: 38 tests exist and all fail with "Not built yet"

## Code tasks

- [x] 1 (R9): Implement `maskCnic(cnic)` — replace the 7 middle digits with `*******` | Files: lib/ration-desk.ts | Done when: R9-a and R9-b pass

- [x] 2 (R1–R7, R10): Implement `createRationDesk()` with `registerFamily()` and `getFamily()` — validate all fields in order (name, CNIC, phone, area, members, income, duplicate CNIC), save valid family, return error for invalid | Files: lib/ration-desk.ts | Done when: R1-a, R1-b, R1-c, R2-a–d, R3-a–d, R4-a–f, R5-a–e, R6-a–d, R7-a, R10-a, R10-b all pass

- [x] 3 (R8): Implement eligibility calculation inside `registerFamily()` — use `Math.floor(income / members)` to get income per person, assign status: ≤8000 → eligible, 8001–12000 → review, >12000 → not_eligible | Files: lib/ration-desk.ts | Done when: R8-a–g all pass

- [x] 4: Implement `getData()` — return `{ families }` so the page can save to localStorage, and make `createRationDesk(saved)` load from that saved data | Files: lib/ration-desk.ts | Done when: `npm test` is all green (38 tests pass)

- [ ] 5: Build the families page — registration form (name, CNIC, phone, area dropdown, members, income, Register button), result message after submit, families list table (name, masked CNIC, area, members, status badge) | Files: app/families/page.tsx | Done when: page loads at /families, form registers a family, list shows masked CNIC and status

- [ ] 6: Add localStorage — save `getData()` after every registration, load saved data inside `useEffect` on mount so data survives page refresh | Files: app/families/page.tsx | Done when: register a family, refresh the page, family still appears in the list

- [ ] 7: Add navigation menu — links to Families, Stock, Distribution, Report on every page | Files: app/layout.tsx | Done when: menu is visible on all pages and links work

- [ ] 8 (final): Run `npm test` and `npm run build`, set spec status to Done, check all tasks are ticked | Files: specs/01-families/spec.md | Done when: all 38 tests green, build passes with no errors
