# Tasks: Monthly Report

- Plan: specs/04-report/plan.md

> Each task takes 30 minutes or less. Tests were written before code. Tick [x] only when the check passes.

## Already done
- [x] 0: Write tests for R22–R26 | Files: tests/04-report.test.ts | Done when: 14 tests exist and all fail with "Not built yet"

## Code tasks

- [x] 1 (R22–R26): Implement `getMonthlyReport(month)` — filter distributions by month, count families served, build byArea and stockUsed with all 5 keys always present, build notServed from eligible families not in that month's distributions | Files: lib/ration-desk.ts | Done when: all 14 report tests pass

- [x] 2: Build the report page — month picker (defaults to current month), summary card (families served), by-area table (all 5 areas), stock-used table (all 5 items), not-served table (masked CNIC + name), CSV download button | Files: app/report/page.tsx | Done when: page loads at /report, picking a month shows correct data, CSV downloads with correct content

- [x] 3 (final): Run `npm test` and `npm run build`, set spec status to Done, check all tasks are ticked | Files: specs/04-report/spec.md | Done when: all 87 tests green (73 previous + 14 report), build passes with no errors
