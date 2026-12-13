# Spec: Stock

- Feature: 02 Stock
- Status: Draft

> A spec says WHAT and WHY. No code, file names or libraries.

## 1. Goal
Volunteers need to record stock when supplies arrive and see how much of each item is available. The system must warn when any item is running low so the desk never runs out unexpectedly. The two package sizes must be visible so volunteers know exactly how much each family gets.

## 2. User stories
- As a volunteer, I want to add stock for an item when supplies arrive, so that the system knows what is available.
- As a volunteer, I want to see the current quantity of each item, so that I know what is in stock.
- As a volunteer, I want to see a warning when an item is running low, so that I can arrange more supplies in time.
- As a volunteer, I want to see the Small and Large package contents, so that I know exactly what each family receives.

## 3. Rules
- R11: The desk tracks 5 items: flour (kg), rice (kg), sugar (kg), oil (litres), daal (kg). All start at 0.
- R12: Volunteers add stock by choosing an item and entering a quantity. Quantity must be a whole number greater than 0. Negative, zero or decimal quantities are refused.
- R13: Each family gets a package based on family size:
  - Small (1–4 members): flour 10kg, rice 5kg, sugar 2kg, oil 2L, daal 2kg
  - Large (5+ members): flour 20kg, rice 10kg, sugar 4kg, oil 4L, daal 4kg
- R14: An item is running low when its stock is at or below the Large package amount for that item. Show a warning listing every low item by name.
- R15: Stock can never go below 0. Any action that would reduce stock below 0 is refused.

## 4. Acceptance criteria

### R11 — Stock starts at 0
- R11-a: Given a new desk, when getStock is called, then all 5 items have quantity 0.

### R12 — Adding stock
- R12-a: Given flour stock is 0, when addStock("flour", 50) is called, then getStock returns flour = 50.
- R12-b: Given rice stock is 20, when addStock("rice", 30) is called, then getStock returns rice = 50 (quantities add up).
- R12-c: Given quantity = 0, when addStock("flour", 0) is called, then it is refused with an error and stock is unchanged.
- R12-d: Given quantity = -5, when addStock("sugar", -5) is called, then it is refused with an error and stock is unchanged.
- R12-e: Given quantity = 2.5 (decimal), when addStock("oil", 2.5) is called, then it is refused with an error and stock is unchanged.
- R12-f: Given an unknown item "bread", when addStock("bread", 10) is called, then it is refused with an error and stock is unchanged.
- R12-g: Given quantity = 1 (minimum valid), when addStock("daal", 1) is called, then it is accepted and daal = 1.

### R13 — Package sizes
- R13-a: Given a family of 4 (Small), the package is flour 10, rice 5, sugar 2, oil 2, daal 2.
- R13-b: Given a family of 5 (Large), the package is flour 20, rice 10, sugar 4, oil 4, daal 4.
- R13-c: Given a family of 1 (Small), the package is flour 10, rice 5, sugar 2, oil 2, daal 2.
- R13-d: Given a family of 20 (Large), the package is flour 20, rice 10, sugar 4, oil 4, daal 4.

### R14 — Low stock warning (at or below Large package amount)
- R14-a: Given flour stock = 20 (exactly at Large package amount), when getLowStockItems is called, then "flour" is in the list.
- R14-b: Given flour stock = 19 (below Large package amount), when getLowStockItems is called, then "flour" is in the list.
- R14-c: Given flour stock = 21 (above Large package amount), when getLowStockItems is called, then "flour" is NOT in the list.
- R14-d: Given all items are at 0, when getLowStockItems is called, then all 5 items are in the list.
- R14-e: Given all items are above their Large package amount, when getLowStockItems is called, then the list is empty.
- R14-f: Given rice stock = 10 (exactly at Large package amount for rice), when getLowStockItems is called, then "rice" is in the list.

### R15 — Stock never goes below 0
- R15-a: Given flour stock = 0, when a distribution would reduce it below 0, then it is refused and stock stays at 0.

## 5. Edge cases
- Adding stock to an item already at 0: allowed, stock becomes the added quantity.
- Adding stock multiple times: quantities accumulate correctly.
- quantity = 1 (minimum valid whole number): accepted.
- quantity = 0: refused (R12).
- quantity = -1: refused (R12).
- quantity = 1.5 (decimal): refused (R12).
- Unknown item name like "bread": refused (R12).
- All 5 items at exactly the Large package threshold: all 5 appear in low stock warning.

## 6. Not included
- Removing or adjusting stock manually.
- Tracking which volunteer added stock or when.
- Stock history or audit log.
- Different package sizes for different items.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| When exactly is an item "running low"? | When stock is at or below the Large package amount for that item (flour ≤ 20, rice ≤ 10, sugar ≤ 4, oil ≤ 4, daal ≤ 4). |
| What about exactly at the low level — is it low? | Yes, exactly at the threshold counts as low. |
| Can quantity be a decimal like 2.5? | No. Whole numbers only. |
| What happens if an unknown item is added? | Refuse it with a clear error. |

## 8. Change log
- v1 (2026-12-14): first version
