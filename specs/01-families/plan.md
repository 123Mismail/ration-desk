# Plan: Families

- Spec: specs/01-families/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
All business rules (validation, eligibility calculation, CNIC masking) go in `lib/ration-desk.ts`. The page (`app/families/page.tsx`) is a "use client" component that calls the library, saves data to `localStorage` after every change, and loads it on mount inside `useEffect`. The families list and registration form live on one page. No new libraries are needed — only built-in TypeScript and React.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `lib/ration-desk.ts` | Changed | Implements `maskCnic`, `createRationDesk`, `registerFamily`, `getFamily`, `getData` |
| `app/families/page.tsx` | New | Registration form + families list page |
| `app/layout.tsx` | Changed | Adds navigation menu with links to all pages |
| `tests/01-families.test.ts` | Already written | 38 tests covering R1–R10 |

## 3. Data
Families are stored as an array inside the desk. Each family has:

```
{
  name: "Ahmed Khan",
  cnic: "42101-1234567-1",
  phone: "03001234567",
  area: "Orangi",
  members: 4,
  income: 20000,
  status: "eligible"   // "eligible" | "review" | "not_eligible"
}
```

`getData()` returns `{ families: Family[] }` which is saved as a JSON string in `localStorage` under the key `"ration-desk"`.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `maskCnic(cnic)` | `string` | `string` | R9: replace middle 7 chars with `*******` |
| `createRationDesk(saved?)` | `DeskData` (optional) | `RationDesk` | Loads saved families array or starts empty |
| `registerFamily(input)` | `FamilyInput` | `Result<{ status }>` | R1–R8, R10: validate all fields, calculate status, save if valid |
| `getFamily(cnic)` | `string` | `Family \| undefined` | Looks up family by CNIC |
| `getData()` | — | `DeskData` | Returns `{ families }` for saving to localStorage |

### Validation order inside `registerFamily`
1. R1: name not empty or only spaces
2. R2: CNIC matches `/^\d{5}-\d{7}-\d$/`
3. R3: phone matches `/^03\d{9}$/`
4. R4: area is one of the 5 allowed values
5. R5: members is whole number, 1–20
6. R6: income is whole number (integer), >= 0
7. R7: CNIC not already registered
8. R8: calculate `perPerson = Math.floor(income / members)`, assign status

## 5. Screens

### `/families` page
- **Top:** navigation menu (Families | Stock | Distribution | Report)
- **Registration form:**
  - Name (text input)
  - CNIC (text input, placeholder `42101-1234567-1`)
  - Phone (text input, placeholder `03001234567`)
  - Area (dropdown: Naya Nazimabad, Orangi, Korangi, Lyari, Malir)
  - Members (number input)
  - Monthly Income in Rs (number input)
  - Register button
- **Result area:** shows success (status badge) or error message after submit
- **Families list table:**
  - Columns: Name | Masked CNIC | Area | Members | Status
  - Status shown as coloured badge: green = eligible, yellow = review, red = not eligible
  - Data persists after page refresh

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R1-a: empty name is refused | R1-a | tests/01-families.test.ts |
| R1-b: name with only spaces is refused | R1-b | tests/01-families.test.ts |
| R1-c: valid name is accepted | R1-c | tests/01-families.test.ts |
| R2-a: correct CNIC format is accepted | R2-a | tests/01-families.test.ts |
| R2-b: CNIC with no dashes is refused | R2-b | tests/01-families.test.ts |
| R2-c: CNIC with wrong segment lengths is refused | R2-c | tests/01-families.test.ts |
| R2-d: CNIC with space instead of dash is refused | R2-d | tests/01-families.test.ts |
| R3-a: valid phone is accepted | R3-a | tests/01-families.test.ts |
| R3-b: phone with 10 digits is refused | R3-b | tests/01-families.test.ts |
| R3-c: phone not starting with 03 is refused | R3-c | tests/01-families.test.ts |
| R3-d: phone with 12 digits is refused | R3-d | tests/01-families.test.ts |
| R4-a to R4-e: all 5 valid areas accepted | R4-a–e | tests/01-families.test.ts |
| R4-f: invalid area Defence is refused | R4-f | tests/01-families.test.ts |
| R5-a: members = 1 accepted | R5-a | tests/01-families.test.ts |
| R5-b: members = 20 accepted | R5-b | tests/01-families.test.ts |
| R5-c: members = 0 refused | R5-c | tests/01-families.test.ts |
| R5-d: members = 21 refused | R5-d | tests/01-families.test.ts |
| R5-e: members = 2.5 refused | R5-e | tests/01-families.test.ts |
| R6-a: income = 0 accepted, eligible | R6-a | tests/01-families.test.ts |
| R6-b: income = 20000 accepted | R6-b | tests/01-families.test.ts |
| R6-c: income = 20000.50 refused | R6-c | tests/01-families.test.ts |
| R6-d: income = -1000 refused | R6-d | tests/01-families.test.ts |
| R7-a: duplicate CNIC refused, original unchanged | R7-a | tests/01-families.test.ts |
| R8-a: 8000/person → eligible, getFamily returns record | R8-a | tests/01-families.test.ts |
| R8-b: 7999/person → eligible | R8-b | tests/01-families.test.ts |
| R8-c: 8001/person → review | R8-c | tests/01-families.test.ts |
| R8-d: 10000/person → review | R8-d | tests/01-families.test.ts |
| R8-e: 12000/person → review | R8-e | tests/01-families.test.ts |
| R8-f: 12001/person → not_eligible | R8-f | tests/01-families.test.ts |
| R8-g: 1 member, income 0 → eligible | R8-g | tests/01-families.test.ts |
| R9-a: maskCnic "42101-1234567-1" → "42101-*******-1" | R9-a | tests/01-families.test.ts |
| R9-b: maskCnic "35202-9876543-2" → "35202-*******-2" | R9-b | tests/01-families.test.ts |
| R10-a: invalid area saves nothing | R10-a | tests/01-families.test.ts |
| R10-b: CNIC with spaces saves nothing | R10-b | tests/01-families.test.ts |

## 7. Risks
- `localStorage` is not available during server-side rendering in Next.js — must read it inside `useEffect` only, otherwise a "hydration" error appears.
- Decimal income like `20000.5` passed as a number — use `Number.isInteger()` to detect it.
- Floor division for eligibility: use `Math.floor(income / members)` not regular division.
- Two desks must never share data — each `createRationDesk()` call creates its own private array.
