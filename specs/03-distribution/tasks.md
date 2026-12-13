# Tasks: Distribution

- Plan: specs/03-distribution/plan.md

> Each task takes 30 minutes or less. Tests were written before code. Tick [x] only when the check passes.

## Already done
- [x] 0: Write tests for R16–R21 | Files: tests/03-distribution.test.ts | Done when: 15 tests exist and all fail with "Not built yet"

## Code tasks

- [ ] 1 (R16, R17, R18, R19, R20, R21): Implement `distribute(cnic, date)` — four checks in order (found, eligible, not served this month, enough stock), deduct stock, record distribution, build and return slip with sequential slip number | Files: lib/ration-desk.ts | Done when: all 15 distribution tests pass

- [ ] 2: Extend `getData()` to include `distributions` and `slipCounter` — restore both from saved data on `createRationDesk(saved)` so slip numbers and served history survive page refresh | Files: lib/ration-desk.ts | Done when: distribute, refresh, slip number continues from where it left off (manual check)

- [ ] 3: Build the distribution page — CNIC input, date picker, Give Ration button, slip card on success (slip number, name, masked CNIC, area, date, package type, item quantities), error message on refusal | Files: app/distribution/page.tsx | Done when: page loads at /distribution, form distributes, slip appears, refusals show reason

- [ ] 4: Add localStorage — save `getData()` after every distribution, load saved data on mount inside `useEffect` | Files: app/distribution/page.tsx | Done when: distribute, refresh, slip number increments correctly on next distribution

- [ ] 5 (final): Run `npm test` and `npm run build`, set spec status to Done, check all tasks are ticked | Files: specs/03-distribution/spec.md | Done when: all 73 tests green (58 previous + 15 distribution), build passes with no errors
