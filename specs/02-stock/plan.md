# Plan: Stock

- Spec: specs/02-stock/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
All stock rules go in `lib/ration-desk.ts` inside `createRationDesk()`. Stock is kept as a plain `Record<Item, number>` initialised to 0 for all 5 items. `getPackage` is a pure helper used both directly and later by `distribute()`. The stock page (`app/stock/page.tsx`) is a "use client" component that calls the library, persists via `localStorage` after every change, and loads on mount inside `useEffect`. No new libraries are needed.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `lib/ration-desk.ts` | Changed | Implements `addStock`, `getStock`, `getLowStockItems`, `getPackage`; extends `getData` to include stock |
| `app/stock/page.tsx` | New | Add-stock form + current stock table + low-stock warning banner + package sizes panel |
| `tests/02-stock.test.ts` | Already written | 19 tests covering R11-R15 |

## 3. Data
Stock is stored inside the desk alongside families:

```
stock = { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 }
```

`getData()` returns `{ families, stock }` so both are saved to `localStorage` together.

## 4. Constants
```
SMALL_PACKAGE = { flour: 10, rice: 5,  sugar: 2, oil: 2, daal: 2 }  // members 1–4
LARGE_PACKAGE = { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 }  // members 5+
```
Low threshold = same as LARGE_PACKAGE (item is low when stock ≤ Large amount).

## 5. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `addStock(item, quantity)` | `string, number` | `Result` | R12: item in ITEMS, quantity whole number > 0 |
| `getStock()` | — | `Record<Item, number>` | R11: returns all 5 items |
| `getLowStockItems()` | — | `Item[]` | R14: items where stock ≤ LARGE_PACKAGE amount |
| `getPackage(members)` | `number` | `Record<Item, number>` | R13: 1–4 → Small, 5+ → Large |

### Validation order inside `addStock`
1. R12-f: item in ITEMS — refuse if unknown
2. R12-c/d/e: quantity is whole number > 0 (`Number.isInteger(q) && q > 0`) — refuse otherwise
3. stock[item] += quantity

### `getPackage` logic
- members ≤ 4 → return SMALL_PACKAGE
- members ≥ 5 → return LARGE_PACKAGE

### `getLowStockItems` logic
- For each item in ITEMS: if stock[item] ≤ LARGE_PACKAGE[item], include it

## 6. Screens

### `/stock` page
- **Add stock form:** item dropdown (Flour / Rice / Sugar / Oil / Daal), quantity input, Add Stock button
- **Result area:** success or error message after submit
- **Current stock table:** Item | Quantity | Unit | Status badge (OK green / Low red)
- **Low stock warning banner:** shows when at least one item is low, lists all low items by name
- **Package sizes panel:** shows Small (1–4 members) and Large (5+ members) contents

## 7. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R11-a: all 5 items start at 0 | R11-a | tests/02-stock.test.ts |
| R12-a: addStock flour 50 → flour = 50 | R12-a | tests/02-stock.test.ts |
| R12-b: addStock rice 20 then 30 → rice = 50 | R12-b | tests/02-stock.test.ts |
| R12-c: quantity 0 is refused | R12-c | tests/02-stock.test.ts |
| R12-d: quantity -5 is refused | R12-d | tests/02-stock.test.ts |
| R12-e: quantity 2.5 is refused | R12-e | tests/02-stock.test.ts |
| R12-f: unknown item refused | R12-f | tests/02-stock.test.ts |
| R12-g: quantity 1 is accepted | R12-g | tests/02-stock.test.ts |
| R13-a: 4 members → Small package | R13-a | tests/02-stock.test.ts |
| R13-b: 5 members → Large package | R13-b | tests/02-stock.test.ts |
| R13-c: 1 member → Small package | R13-c | tests/02-stock.test.ts |
| R13-d: 20 members → Large package | R13-d | tests/02-stock.test.ts |
| R14-a: flour = 20 → in low list | R14-a | tests/02-stock.test.ts |
| R14-b: flour = 19 → in low list | R14-b | tests/02-stock.test.ts |
| R14-c: flour = 21 → NOT in low list | R14-c | tests/02-stock.test.ts |
| R14-d: all at 0 → all 5 in low list | R14-d | tests/02-stock.test.ts |
| R14-e: all above threshold → empty list | R14-e | tests/02-stock.test.ts |
| R14-f: rice = 10 → in low list | R14-f | tests/02-stock.test.ts |
| R15-a: flour = 0, distribute refused, stock stays 0 | R15-a | tests/02-stock.test.ts |

## 8. Risks
- `localStorage` not available during SSR — read inside `useEffect` only.
- `getData()` now returns `{ families, stock }` — page must load both when restoring.
- `getPackage` is shared by stock (R13) and future `distribute` (feature 3) — keep it inside the desk.
- Two desks must never share stock — each `createRationDesk()` call creates its own private stock object.
