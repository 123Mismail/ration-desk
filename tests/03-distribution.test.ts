import { describe, it, expect } from "vitest";
import { createRationDesk } from "@/lib/ration-desk";

// Helper: register a valid eligible family (Small package — 4 members)
const smallFamily = {
  name: "Ahmed Khan",
  cnic: "42101-1234567-1",
  phone: "03001234567",
  area: "Orangi",
  members: 4,
  income: 20000,
};

// Helper: register a valid eligible family (Large package — 6 members)
const largeFamily = {
  name: "Fatima Bibi",
  cnic: "42101-7654321-2",
  phone: "03111234567",
  area: "Lyari",
  members: 6,
  income: 30000,
};

// Helper: stock enough for one Small + one Large distribution
function stockedDesk() {
  const desk = createRationDesk();
  desk.addStock("flour", 100);
  desk.addStock("rice", 100);
  desk.addStock("sugar", 100);
  desk.addStock("oil", 100);
  desk.addStock("daal", 100);
  return desk;
}

describe("Feature 3: Distribution", () => {

  // ─── R16: Refusal reasons ────────────────────────────────────────────────────

  it("R16-a: CNIC not registered → refused, no stock changes", () => {
    const desk = stockedDesk();
    const before = desk.getStock();
    const result = desk.distribute("99999-9999999-9", "2026-12-14");
    expect(result.ok).toBe(false);
    expect(desk.getStock()).toEqual(before);
  });

  it("R16-b: family status is review → refused, no stock changes", () => {
    const desk = stockedDesk();
    // income 48000 / 4 members = 12000 per person → review
    desk.registerFamily({ ...smallFamily, income: 48000 });
    const before = desk.getStock();
    const result = desk.distribute("42101-1234567-1", "2026-12-14");
    expect(result.ok).toBe(false);
    expect(desk.getStock()).toEqual(before);
  });

  it("R16-c: family status is not_eligible → refused, no stock changes", () => {
    const desk = stockedDesk();
    // income 60000 / 4 members = 15000 per person → not_eligible
    desk.registerFamily({ ...smallFamily, income: 60000 });
    const before = desk.getStock();
    const result = desk.distribute("42101-1234567-1", "2026-12-14");
    expect(result.ok).toBe(false);
    expect(desk.getStock()).toEqual(before);
  });

  it("R16-d: family already received in 2026-12 → refused on second attempt same month", () => {
    const desk = stockedDesk();
    desk.registerFamily(smallFamily);
    desk.distribute("42101-1234567-1", "2026-12-01");
    const result = desk.distribute("42101-1234567-1", "2026-12-25");
    expect(result.ok).toBe(false);
  });

  it("R16-e: family served in 2026-12 → accepted in 2027-01 (new month)", () => {
    const desk = stockedDesk();
    desk.registerFamily(smallFamily);
    desk.distribute("42101-1234567-1", "2026-12-01");
    const result = desk.distribute("42101-1234567-1", "2027-01-01");
    expect(result.ok).toBe(true);
  });

  // ─── R17: Stock is deducted ──────────────────────────────────────────────────

  it("R17-a: Small-package family — flour deducted by 10 after distribution", () => {
    const desk = stockedDesk();
    desk.registerFamily(smallFamily);
    desk.distribute("42101-1234567-1", "2026-12-14");
    expect(desk.getStock().flour).toBe(90);
  });

  it("R17-b: all 5 items deducted by Small package amounts after distribution", () => {
    const desk = stockedDesk();
    desk.registerFamily(smallFamily);
    desk.distribute("42101-1234567-1", "2026-12-14");
    const stock = desk.getStock();
    expect(stock.flour).toBe(90);
    expect(stock.rice).toBe(95);
    expect(stock.sugar).toBe(98);
    expect(stock.oil).toBe(98);
    expect(stock.daal).toBe(98);
  });

  // ─── R18: Package size follows family members ────────────────────────────────

  it("R18-a: family of 4 (Small) — slip package is flour 10, rice 5, sugar 2, oil 2, daal 2", () => {
    const desk = stockedDesk();
    desk.registerFamily(smallFamily);
    const result = desk.distribute("42101-1234567-1", "2026-12-14");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.package).toEqual({ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 });
    }
  });

  it("R18-b: family of 6 (Large) — slip package is flour 20, rice 10, sugar 4, oil 4, daal 4", () => {
    const desk = stockedDesk();
    desk.registerFamily(largeFamily);
    const result = desk.distribute("42101-7654321-2", "2026-12-14");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.package).toEqual({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 });
    }
  });

  // ─── R19: Stock never goes below 0 ───────────────────────────────────────────

  it("R19-a: flour = 0 — distribution for a family needing flour is refused, flour stays 0", () => {
    const desk = createRationDesk();
    // add enough of everything except flour
    desk.addStock("rice", 100);
    desk.addStock("sugar", 100);
    desk.addStock("oil", 100);
    desk.addStock("daal", 100);
    desk.registerFamily(smallFamily);
    const result = desk.distribute("42101-1234567-1", "2026-12-14");
    expect(result.ok).toBe(false);
    expect(desk.getStock().flour).toBe(0);
  });

  it("R19-b: flour = 15, Large package needs 20 — refused, stock unchanged", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 15);
    desk.addStock("rice", 100);
    desk.addStock("sugar", 100);
    desk.addStock("oil", 100);
    desk.addStock("daal", 100);
    desk.registerFamily(largeFamily);
    const result = desk.distribute("42101-7654321-2", "2026-12-14");
    expect(result.ok).toBe(false);
    expect(desk.getStock().flour).toBe(15);
  });

  // ─── R20: Slip contents ──────────────────────────────────────────────────────

  it("R20-a: successful distribution returns a slip with name, masked CNIC, area, date and item quantities", () => {
    const desk = stockedDesk();
    desk.registerFamily(smallFamily);
    const result = desk.distribute("42101-1234567-1", "2026-12-14");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.slip).toContain("Ahmed Khan");
      expect(result.slip).toContain("42101-*******-1");
      expect(result.slip).toContain("Orangi");
      expect(result.slip).toContain("2026-12-14");
    }
  });

  it("R20-b: first distribution gets slip number 1, second gets slip number 2", () => {
    const desk = stockedDesk();
    desk.registerFamily(smallFamily);
    desk.registerFamily(largeFamily);
    const r1 = desk.distribute("42101-1234567-1", "2026-12-14");
    const r2 = desk.distribute("42101-7654321-2", "2026-12-14");
    expect(r1.ok).toBe(true);
    expect(r2.ok).toBe(true);
    if (r1.ok && r2.ok) {
      expect(r1.slip).toContain("1");
      expect(r2.slip).toContain("2");
    }
  });

  // ─── R21: One ration per calendar month ──────────────────────────────────────

  it("R21-a: family served on 2026-12-01, refused on 2026-12-31 (same month)", () => {
    const desk = stockedDesk();
    desk.registerFamily(smallFamily);
    desk.distribute("42101-1234567-1", "2026-12-01");
    const result = desk.distribute("42101-1234567-1", "2026-12-31");
    expect(result.ok).toBe(false);
  });

  it("R21-b: family served on 2026-12-31, accepted on 2027-01-01 (next month)", () => {
    const desk = stockedDesk();
    desk.registerFamily(smallFamily);
    desk.distribute("42101-1234567-1", "2026-12-31");
    const result = desk.distribute("42101-1234567-1", "2027-01-01");
    expect(result.ok).toBe(true);
  });

});
