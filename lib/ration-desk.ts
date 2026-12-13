/**
 * Ration Desk: the business rules.
 *
 * This file is the "contract". The lead's hidden tests call these exact names,
 * so keep every name, input and output below. You build the insides.
 *
 * Rules for this file:
 * - Only rules and data here. No React, no page code, no localStorage, no database.
 * - Every function returns a result. It never shows anything on the screen.
 */

export const AREAS = ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"] as const;
export const ITEMS = ["flour", "rice", "sugar", "oil", "daal"] as const;

export type Area = (typeof AREAS)[number];
export type Item = (typeof ITEMS)[number];
export type Status = "eligible" | "review" | "not_eligible";

/** What the volunteer types when registering a family. */
export type FamilyInput = {
  name: string;
  cnic: string; // like "42101-1234567-1"
  phone: string; // like "03001234567"
  area: string;
  members: number;
  income: number; // monthly income of the whole family, in rupees
};

export type Family = FamilyInput & { status: Status };

/** Every action returns { ok: true, ... } or { ok: false, error: "clear message" }. */
export type Fail = { ok: false; error: string };
export type Result<T = object> = ({ ok: true } & T) | Fail;

export type MonthlyReport = {
  familiesServed: number;
  byArea: Record<Area, number>; // every area, 0 if nobody was served there
  stockUsed: Record<Item, number>; // every item, 0 if none was used
  notServed: string[]; // CNICs of eligible families not served in this month, in the order they were registered
};

/** All saved data. The page saves this (for example in localStorage) and gives it back next time. */
export type DeskData = unknown;

export type RationDesk = {
  registerFamily(input: FamilyInput): Result<{ status: Status }>;
  getFamily(cnic: string): Family | undefined;
  addStock(item: string, quantity: number): Result;
  getStock(): Record<Item, number>;
  getLowStockItems(): Item[];
  getPackage(members: number): Record<Item, number>;
  distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }>; // date like "2026-12-14"
  getMonthlyReport(month: string): MonthlyReport; // month like "2026-12"
  getData(): DeskData;
};

/** Hides the middle of a CNIC: "42101-1234567-1" becomes "42101-*******-1". */
export function maskCnic(cnic: string): string {
  const parts = cnic.split("-");
  if (parts.length !== 3) return cnic;
  return `${parts[0]}-*******-${parts[2]}`;
}

// R13: package contents by size
const SMALL_PACKAGE: Record<Item, number> = { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 };
const LARGE_PACKAGE: Record<Item, number> = { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 };

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: DeskData): RationDesk {
  // Load saved data or start fresh
  const data = saved as {
    families?: Family[];
    stock?: Record<Item, number>;
    distributions?: { cnic: string; month: string }[];
    slipCounter?: number;
  } | undefined;
  const families: Family[] = data?.families ? [...data.families] : [];
  const stock: Record<Item, number> = data?.stock
    ? { ...data.stock }
    : { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };
  const distributions: { cnic: string; month: string }[] = data?.distributions
    ? [...data.distributions]
    : [];
  let slipCounter: number = data?.slipCounter ?? 1;

  function registerFamily(input: FamilyInput): Result<{ status: Status }> {
    // R1: name must not be empty or only spaces
    if (!input.name || input.name.trim() === "") {
      return { ok: false, error: "Name is required." };
    }

    // R2: CNIC must match 42101-1234567-1 format
    if (!/^\d{5}-\d{7}-\d$/.test(input.cnic)) {
      return { ok: false, error: "CNIC must be in the format 42101-1234567-1." };
    }

    // R3: phone must be 11 digits starting with 03
    if (!/^03\d{9}$/.test(input.phone)) {
      return { ok: false, error: "Phone must be 11 digits and start with 03." };
    }

    // R4: area must be one of the 5 allowed areas
    if (!(AREAS as readonly string[]).includes(input.area)) {
      return { ok: false, error: `Area must be one of: ${AREAS.join(", ")}.` };
    }

    // R5: members must be a whole number between 1 and 20
    if (!Number.isInteger(input.members) || input.members < 1 || input.members > 20) {
      return { ok: false, error: "Members must be a whole number between 1 and 20." };
    }

    // R6: income must be a whole number >= 0
    if (!Number.isInteger(input.income) || input.income < 0) {
      return { ok: false, error: "Income must be a whole number of rupees (0 or more)." };
    }

    // R7: CNIC must not already be registered
    if (families.some((f) => f.cnic === input.cnic)) {
      return { ok: false, error: "This CNIC is already registered." };
    }

    // R8: calculate eligibility by income per person (floor division)
    const perPerson = Math.floor(input.income / input.members);
    let status: Status;
    if (perPerson <= 8000) {
      status = "eligible";
    } else if (perPerson <= 12000) {
      status = "review";
    } else {
      status = "not_eligible";
    }

    // Save and return
    families.push({ ...input, status });
    return { ok: true, status };
  }

  function getFamily(cnic: string): Family | undefined {
    return families.find((f) => f.cnic === cnic);
  }

  function getData(): DeskData {
    return { families, stock, distributions, slipCounter };
  }

  // R12: add stock for a known item — quantity must be a whole number > 0
  function addStock(item: string, quantity: number): Result {
    if (!(ITEMS as readonly string[]).includes(item)) {
      return { ok: false, error: `Unknown item "${item}". Must be one of: ${ITEMS.join(", ")}.` };
    }
    if (!Number.isInteger(quantity) || quantity <= 0) {
      return { ok: false, error: "Quantity must be a whole number greater than 0." };
    }
    stock[item as Item] += quantity;
    return { ok: true };
  }

  // R11: return current stock for all 5 items
  function getStock(): Record<Item, number> {
    return { ...stock };
  }

  // R14: return items whose stock is at or below the Large package amount
  function getLowStockItems(): Item[] {
    return ITEMS.filter((item) => stock[item] <= LARGE_PACKAGE[item]);
  }

  // R13: return package contents based on family size
  function getPackage(members: number): Record<Item, number> {
    return members <= 4 ? { ...SMALL_PACKAGE } : { ...LARGE_PACKAGE };
  }

  // R16–R21: give a ration package to a family
  function distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }> {
    // R16-a: family must be registered
    const family = families.find((f) => f.cnic === cnic);
    if (!family) {
      return { ok: false, error: "Family not found." };
    }

    // R16-b/c: family must be eligible
    if (family.status !== "eligible") {
      return { ok: false, error: "Family is not eligible." };
    }

    // R16-d / R21: one ration per calendar month
    const month = date.slice(0, 7); // "2026-12"
    if (distributions.some((d) => d.cnic === cnic && d.month === month)) {
      return { ok: false, error: "Already received this month." };
    }

    // R19: check every item has enough stock
    const pkg = getPackage(family.members);
    for (const item of ITEMS) {
      if (stock[item] < pkg[item]) {
        return { ok: false, error: "Not enough stock." };
      }
    }

    // R17: deduct stock
    for (const item of ITEMS) {
      stock[item] -= pkg[item];
    }

    // Record distribution
    distributions.push({ cnic, month });

    // R20: build slip
    const slipNum = slipCounter++;
    const packageType = family.members <= 4 ? "Small" : "Large";
    const UNIT: Record<Item, string> = { flour: "kg", rice: "kg", sugar: "kg", oil: "L", daal: "kg" };
    const lines = [
      `Slip #${slipNum}`,
      `Name: ${family.name}`,
      `CNIC: ${maskCnic(cnic)}`,
      `Area: ${family.area}`,
      `Date: ${date}`,
      `Package: ${packageType}`,
      `  Flour:  ${pkg.flour} ${UNIT.flour}`,
      `  Rice:   ${pkg.rice} ${UNIT.rice}`,
      `  Sugar:  ${pkg.sugar} ${UNIT.sugar}`,
      `  Oil:    ${pkg.oil} ${UNIT.oil}`,
      `  Daal:   ${pkg.daal} ${UNIT.daal}`,
    ];

    return { ok: true, slip: lines.join("\n"), package: pkg };
  }

  // R22–R26: produce a summary report for a given calendar month
  function getMonthlyReport(month: string): MonthlyReport {
    // R23: distributions in this month
    const servedCnics = new Set(
      distributions.filter((d) => d.month === month).map((d) => d.cnic)
    );

    // R23: count of distinct families served
    const familiesServed = servedCnics.size;

    // R24: by-area breakdown — all 5 areas start at 0
    const byArea: Record<Area, number> = {
      "Naya Nazimabad": 0,
      "Orangi": 0,
      "Korangi": 0,
      "Lyari": 0,
      "Malir": 0,
    };

    // R25: stock used — all 5 items start at 0
    const stockUsed: Record<Item, number> = {
      flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0,
    };

    for (const cnic of servedCnics) {
      const family = families.find((f) => f.cnic === cnic);
      if (!family) continue;
      // R24: increment area count
      byArea[family.area as Area] += 1;
      // R25: add package amounts to stock used
      const pkg = getPackage(family.members);
      for (const item of ITEMS) {
        stockUsed[item] += pkg[item];
      }
    }

    // R26: eligible families not served this month, in registration order
    const notServed = families
      .filter((f) => f.status === "eligible" && !servedCnics.has(f.cnic))
      .map((f) => f.cnic);

    return { familiesServed, byArea, stockUsed, notServed };
  }

  return {
    registerFamily,
    getFamily,
    getData,
    addStock,
    getStock,
    getLowStockItems,
    getPackage,
    distribute,
    getMonthlyReport,
  };
}
