# AGENTS.md: rules for AI in this project

## 1. About the project
This is a web app for a welfare desk in Karachi. Every month, volunteers sit at the desk, register families and hand out free ration. A supervisor checks difficult cases (families with "review" status). The app replaces a paper register and WhatsApp so that no family can collect ration twice and stock never runs out without warning.

## 2. Tech and folders
- Next.js (App Router) with TypeScript. Tests with Vitest.
- `app/` — pages only. One folder per route (e.g. `app/families/page.tsx`). No business rules here.
- `lib/ration-desk.ts` — business rules only: checks, calculations, data. No React, no localStorage, no database code in this file.
- `tests/` — automated test files only. One file per feature (e.g. `tests/01-families.test.ts`). Never put tests inside `lib/` or `app/`.
- `specs/` — one folder per feature with `spec.md`, `plan.md` and `tasks.md`. Never put code here.

## 3. Commands
- Install: `npm install`
- Run the app: `npm run dev`, then open http://localhost:3000
- Run tests: `npm test`
- Check the build: `npm run build`

## 4. How we work
- Before writing any code, read the feature's `spec.md`, `plan.md` and `tasks.md` in full.
- Do one task at a time. Stop after each task and wait for confirmation.
- Never start a task before the spec, plan and tasks for that feature are committed.
- If anything in the spec is unclear, ask — do not guess.
- After each task, run `npm test`. All old tests must stay green.

## 5. Code rules
- All business rules go in `lib/ration-desk.ts` only. Pages call the library — the library never calls pages.
- Keep functions small and give them clear names that match the contract in `lib/ration-desk.ts`.
- Do not add new npm packages without asking first.
- Do not use global variables. Each `createRationDesk()` call keeps its own data.
- Every function returns a result object (`{ ok: true, ... }` or `{ ok: false, error: "..." }`). Never throw to the UI.
- Data is saved in the browser with `localStorage`. Use `getData()` to save and `createRationDesk(saved)` to load.
- Show the CNIC masked everywhere on the screen using `maskCnic()` (R9). Never show the full CNIC.

## 6. Testing rules
- Every acceptance criterion in the spec has exactly one test named with its ID, e.g. `"R8-a: eligible family at income limit"`.
- Tests go in `tests/` and import from `"@/lib/ration-desk"` only. No page or storage code in tests.
- Write tests before writing the code. Run `npm test` after writing tests — new tests must fail first ("red").
- Never delete a test, add `.skip`, add `.only`, or change an expected value just to make a test pass.
- If a test is wrong, fix the spec first, then the test, and explain the change in the pull request.
- Test both normal cases and limit cases: exactly at the limit, just below, just above.

## 7. Git rules
- Never commit directly to `main`. Every feature gets its own branch (e.g. `feature/01-families`).
- Commit after every completed task with a clear message, e.g. `"Task 2: register checks for name, CNIC and phone"`.
- Commit spec, plan and tasks before any feature code. The git history must show this order.
- One pull request per feature. The PR title matches the feature name.
- Push and open a pull request when all tasks are done and `npm test` and `npm run build` are green.

## 8. Safety and data
- Use only made-up names, CNICs and phone numbers. Never use real people's details.
- Never show a full CNIC on the screen — always use `maskCnic()` (R9).
- Never put secrets (passwords, API keys, database URLs) in code or commit them to GitHub. Secrets go in `.env.local` only, which is listed in `.gitignore`.
- Do not delete or overwrite any file you were not asked to change. Check with `git status` and `git diff` first.
- Do not install new packages or change `package.json` without asking.
- If a task feels risky or destructive, stop and ask before continuing.

## 9. A task is done when
- `npm test` passes — all tests are green, including old ones.
- `npm run build` passes with no errors.
- The task checkbox in `tasks.md` is changed from `[ ]` to `[x]`.
- Only the files listed in the task were changed.
- No real data and no secrets are in any committed file.

## 10. Function names (do not change)
The lead's tests use these. They are written in `lib/ration-desk.ts`.
- Keep every name, input and output in `lib/ration-desk.ts`. Build the insides only.
- `lib/ration-desk.ts` holds the rules only. No React, no localStorage, no database code in it.
- If a change card adds a new input, add it to `lib/ration-desk.ts` and to this list.

| Function | What it does |
|---|---|
| `maskCnic(cnic)` | Hides the middle 7 digits: `"42101-1234567-1"` → `"42101-*******-1"` |
| `createRationDesk(saved?)` | Makes a desk. Pass saved data to continue from where it left off. |
| `registerFamily(input)` | Checks and saves a family (R1–R10). Returns `{ ok, status }` or `{ ok, error }`. |
| `getFamily(cnic)` | Returns the family, or `undefined` if not found. |
| `addStock(item, quantity)` | Adds stock for one item (R12). Returns `{ ok }` or `{ ok, error }`. |
| `getStock()` | Returns current stock for all 5 items. |
| `getLowStockItems()` | Returns the list of items that are running low (R14). |
| `distribute(cnic, date)` | Gives ration (R16–R21). Returns `{ ok, slip, package }` or `{ ok, error }`. |
| `getMonthlyReport(month)` | Report for a month like `"2026-12"` (R22–R25). |
| `getData()` | Returns all data, ready to save (e.g. in localStorage). |

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
