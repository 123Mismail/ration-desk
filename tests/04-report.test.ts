import { describe, it, expect } from "vitest";
import { createRationDesk } from "@/lib/ration-desk";

// Helpers
const familyA = {
  name: "Ahmed Khan",
  cnic: "42101-1234567-1",
  phone: "03001234567",
  area: "Orangi",
  members: 4,   // Small package
  income: 20000,
};

const familyB = {
  name: "Fatima Bibi",
  cnic: "42101-7654321-2",
  phone: "03111234567",
  area: "Lyari",
  members: 6,   // Large package
  income: 30000,
};

const familyC = {
  name: "Zara Hussain",
  cnic: "42101-1111111-3",
  phone: "03211234567",
  area: "Orangi",
  members: 3,   // Small package
  income: 15000,
};

function stockedDesk() {
  const desk = createRationDesk();
  desk.addStock("flour", 500);
  desk.addStock("rice", 500);
  desk.addStock("sugar", 500);
  desk.addStock("oil", 500);
  desk.addStock("daal", 500);
  return desk;
}

describe("Feature 4: Monthly Report", () => {

  // ─── R22: Report structure ───────────────────────────────────────────────────

  it("R22-a: month with no distributions → familiesServed=0, all areas 0, all items 0, notServed has all eligible families", () => {
    const desk = createRationDesk();
    desk.registerFamily(familyA);
    const report = desk.getMonthlyReport("2026-12");
    expect(report.familiesServed).toBe(0);
    expect(report.byArea["Orangi"]).toBe(0);
    expect(report.byArea["Lyari"]).toBe(0);
    expect(report.byArea["Naya Nazimabad"]).toBe(0);
    expect(report.byArea["Korangi"]).toBe(0);
    expect(report.byArea["Malir"]).toBe(0);
    expect(report.stockUsed.flour).toBe(0);
    expect(report.stockUsed.rice).toBe(0);
    expect(report.stockUsed.sugar).toBe(0);
    expect(report.stockUsed.oil).toBe(0);
    expect(report.stockUsed.daal).toBe(0);
    expect(report.notServed).toContain("42101-1234567-1");
  });

  it("R22-b: valid month string returns without error", () => {
    const desk = createRationDesk();
    expect(() => desk.getMonthlyReport("2026-12")).not.toThrow();
  });

  // ─── R23: Families served count ──────────────────────────────────────────────

  it("R23-a: 2 families served in 2026-12 → familiesServed = 2", () => {
    const desk = stockedDesk();
    desk.registerFamily(familyA);
    desk.registerFamily(familyB);
    desk.distribute("42101-1234567-1", "2026-12-01");
    desk.distribute("42101-7654321-2", "2026-12-02");
    const report = desk.getMonthlyReport("2026-12");
    expect(report.familiesServed).toBe(2);
  });

  it("R23-b: family served in 2026-11, another in 2026-12 → familiesServed for 2026-12 = 1", () => {
    const desk = stockedDesk();
    desk.registerFamily(familyA);
    desk.registerFamily(familyB);
    desk.distribute("42101-1234567-1", "2026-11-15");
    desk.distribute("42101-7654321-2", "2026-12-01");
    const report = desk.getMonthlyReport("2026-12");
    expect(report.familiesServed).toBe(1);
  });

  // ─── R24: By area breakdown ───────────────────────────────────────────────────

  it("R24-a: one Orangi family served → byArea.Orangi = 1, all other areas = 0", () => {
    const desk = stockedDesk();
    desk.registerFamily(familyA); // Orangi
    desk.distribute("42101-1234567-1", "2026-12-01");
    const report = desk.getMonthlyReport("2026-12");
    expect(report.byArea["Orangi"]).toBe(1);
    expect(report.byArea["Lyari"]).toBe(0);
    expect(report.byArea["Naya Nazimabad"]).toBe(0);
    expect(report.byArea["Korangi"]).toBe(0);
    expect(report.byArea["Malir"]).toBe(0);
  });

  it("R24-b: no families served → all 5 areas present with value 0", () => {
    const desk = createRationDesk();
    const report = desk.getMonthlyReport("2026-12");
    expect(Object.keys(report.byArea)).toHaveLength(5);
    expect(report.byArea["Orangi"]).toBe(0);
    expect(report.byArea["Lyari"]).toBe(0);
    expect(report.byArea["Naya Nazimabad"]).toBe(0);
    expect(report.byArea["Korangi"]).toBe(0);
    expect(report.byArea["Malir"]).toBe(0);
  });

  // ─── R25: Stock used ──────────────────────────────────────────────────────────

  it("R25-a: one Small-package family served → stockUsed = flour 10, rice 5, sugar 2, oil 2, daal 2", () => {
    const desk = stockedDesk();
    desk.registerFamily(familyA); // 4 members = Small
    desk.distribute("42101-1234567-1", "2026-12-01");
    const report = desk.getMonthlyReport("2026-12");
    expect(report.stockUsed).toEqual({ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 });
  });

  it("R25-b: one Large-package family served → stockUsed = flour 20, rice 10, sugar 4, oil 4, daal 4", () => {
    const desk = stockedDesk();
    desk.registerFamily(familyB); // 6 members = Large
    desk.distribute("42101-7654321-2", "2026-12-01");
    const report = desk.getMonthlyReport("2026-12");
    expect(report.stockUsed).toEqual({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 });
  });

  it("R25-c: two Small-package families served → stockUsed.flour = 20", () => {
    const desk = stockedDesk();
    desk.registerFamily(familyA); // 4 members = Small
    desk.registerFamily(familyC); // 3 members = Small
    desk.distribute("42101-1234567-1", "2026-12-01");
    desk.distribute("42101-1111111-3", "2026-12-02");
    const report = desk.getMonthlyReport("2026-12");
    expect(report.stockUsed.flour).toBe(20);
    expect(report.stockUsed.rice).toBe(10);
  });

  it("R25-d: no distributions → all 5 items present with value 0", () => {
    const desk = createRationDesk();
    const report = desk.getMonthlyReport("2026-12");
    expect(Object.keys(report.stockUsed)).toHaveLength(5);
    expect(report.stockUsed.flour).toBe(0);
    expect(report.stockUsed.rice).toBe(0);
    expect(report.stockUsed.sugar).toBe(0);
    expect(report.stockUsed.oil).toBe(0);
    expect(report.stockUsed.daal).toBe(0);
  });

  // ─── R26: Not served list ─────────────────────────────────────────────────────

  it("R26-a: eligible family not served → CNIC in notServed", () => {
    const desk = createRationDesk();
    desk.registerFamily(familyA);
    const report = desk.getMonthlyReport("2026-12");
    expect(report.notServed).toContain("42101-1234567-1");
  });

  it("R26-b: eligible family served → CNIC NOT in notServed", () => {
    const desk = stockedDesk();
    desk.registerFamily(familyA);
    desk.distribute("42101-1234567-1", "2026-12-01");
    const report = desk.getMonthlyReport("2026-12");
    expect(report.notServed).not.toContain("42101-1234567-1");
  });

  it("R26-c: not_eligible family not served → CNIC NOT in notServed", () => {
    const desk = createRationDesk();
    // income 60000 / 4 = 15000 per person → not_eligible
    desk.registerFamily({ ...familyA, income: 60000 });
    const report = desk.getMonthlyReport("2026-12");
    expect(report.notServed).not.toContain("42101-1234567-1");
  });

  it("R26-d: two eligible families not served → notServed preserves registration order", () => {
    const desk = createRationDesk();
    desk.registerFamily(familyA); // registered first
    desk.registerFamily(familyC); // registered second
    const report = desk.getMonthlyReport("2026-12");
    expect(report.notServed[0]).toBe("42101-1234567-1");
    expect(report.notServed[1]).toBe("42101-1111111-3");
  });

});
