# Tasks: Stock

- Plan: specs/02-stock/plan.md

> Each task takes 30 minutes or less. Tests were written before code. Tick [x] only when the check passes.

## Already done
- [x] 0: Write tests for R11–R15 | Files: tests/02-stock.test.ts | Done when: 19 tests exist and all fail with "Not built yet"

## Code tasks

- [x] 1 (R11, R12, R13): Implement `getStock()`, `addStock(item, quantity)`, and `getPackage(members)` — initialise stock to 0 for all 5 items; validate item is known and quantity is a whole number > 0; accumulate on success; getPackage returns Small for 1–4, Large for 5+ | Files: lib/ration-desk.ts | Done when: R11-a, R12-a–g, R13-a–d all pass

- [x] 2 (R14): Implement `getLowStockItems()` — return every item whose stock is at or below the Large package amount for that item | Files: lib/ration-desk.ts | Done when: R14-a–f all pass

- [ ] 3 (R15): Extend `getData()` to include stock — save and restore stock from `localStorage` so it survives page refresh | Files: lib/ration-desk.ts | Done when: addStock, refresh, stock still shows correct values (manual check)

- [ ] 4: Build the stock page — add-stock form (item dropdown + quantity input + Add Stock button), result message after submit, current stock table (Item | Quantity | Unit | Status badge), low-stock warning banner listing low items, package sizes panel showing Small and Large contents | Files: app/stock/page.tsx | Done when: page loads at /stock, form adds stock, table updates, low-stock banner appears when needed

- [ ] 5: Add localStorage — save `getData()` after every addStock, load saved data on mount inside `useEffect` so stock survives page refresh | Files: app/stock/page.tsx | Done when: add stock, refresh, stock still shows in table

- [ ] 6 (final): Run `npm test` and `npm run build`, set spec status to Done, check all tasks are ticked | Files: specs/02-stock/spec.md | Done when: all 59 tests green (40 families + 19 stock), build passes with no errors
