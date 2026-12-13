import { describe, it, expect } from "vitest";
import { createRationDesk } from "@/lib/ration-desk";

// Helper: a valid family to use in R15-a (which needs distribute)
const validFamily = {
  name: "Test Family",
  cnic: "42101-1234567-1",
  phone: "03001234567",
  area: "Orangi",
  members: 4,  // Small package: flour 10, rice 5, sugar 2, oil 2, daal 2
  income: 20000,
};

describe("Feature 2: Stock", () => {

  // ─── R11: Stock starts at 0 ──────────────────────────────────────────────────

  it("R11-a: given a new desk, all 5 items have quantity 0", () => {
    const desk = createRationDesk();
    const stock = desk.getStock();
    expect(stock.flour).toBe(0);
    expect(stock.rice).toBe(0);
    expect(stock.sugar).toBe(0);
    expect(stock.oil).toBe(0);
    expect(stock.daal).toBe(0);
  });

  // ─── R12: Adding stock ───────────────────────────────────────────────────────

  it("R12-a: given flour = 0, addStock(flour, 50) → flour = 50", () => {
    const desk = createRationDesk();
    const result = desk.addStock("flour", 50);
    expect(result.ok).toBe(true);
    expect(desk.getStock().flour).toBe(50);
  });

  it("R12-b: given rice = 20, addStock(rice, 30) → rice = 50 (accumulates)", () => {
    const desk = createRationDesk();
    desk.addStock("rice", 20);
    const result = desk.addStock("rice", 30);
    expect(result.ok).toBe(true);
    expect(desk.getStock().rice).toBe(50);
  });

  it("R12-c: quantity = 0 is refused and stock is unchanged", () => {
    const desk = createRationDesk();
    const result = desk.addStock("flour", 0);
    expect(result.ok).toBe(false);
    expect(desk.getStock().flour).toBe(0);
  });

  it("R12-d: quantity = -5 is refused and stock is unchanged", () => {
    const desk = createRationDesk();
    const result = desk.addStock("sugar", -5);
    expect(result.ok).toBe(false);
    expect(desk.getStock().sugar).toBe(0);
  });

  it("R12-e: quantity = 2.5 (decimal) is refused and stock is unchanged", () => {
    const desk = createRationDesk();
    const result = desk.addStock("oil", 2.5);
    expect(result.ok).toBe(false);
    expect(desk.getStock().oil).toBe(0);
  });

  it("R12-f: unknown item 'bread' is refused", () => {
    const desk = createRationDesk();
    const result = desk.addStock("bread", 10);
    expect(result.ok).toBe(false);
  });

  it("R12-g: quantity = 1 (minimum valid) is accepted — daal = 1", () => {
    const desk = createRationDesk();
    const result = desk.addStock("daal", 1);
    expect(result.ok).toBe(true);
    expect(desk.getStock().daal).toBe(1);
  });

  // ─── R13: Package sizes ──────────────────────────────────────────────────────

  it("R13-a: family of 4 (Small) gets flour 10, rice 5, sugar 2, oil 2, daal 2", () => {
    const desk = createRationDesk();
    const pkg = desk.getPackage(4);
    expect(pkg).toEqual({ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 });
  });

  it("R13-b: family of 5 (Large) gets flour 20, rice 10, sugar 4, oil 4, daal 4", () => {
    const desk = createRationDesk();
    const pkg = desk.getPackage(5);
    expect(pkg).toEqual({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 });
  });

  it("R13-c: family of 1 (Small) gets flour 10, rice 5, sugar 2, oil 2, daal 2", () => {
    const desk = createRationDesk();
    const pkg = desk.getPackage(1);
    expect(pkg).toEqual({ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 });
  });

  it("R13-d: family of 20 (Large) gets flour 20, rice 10, sugar 4, oil 4, daal 4", () => {
    const desk = createRationDesk();
    const pkg = desk.getPackage(20);
    expect(pkg).toEqual({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 });
  });

  // ─── R14: Low stock warning ──────────────────────────────────────────────────

  it("R14-a: flour = 20 (exactly at Large threshold) → flour is in low stock list", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 20);
    expect(desk.getLowStockItems()).toContain("flour");
  });

  it("R14-b: flour = 19 (below Large threshold) → flour is in low stock list", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 19);
    expect(desk.getLowStockItems()).toContain("flour");
  });

  it("R14-c: flour = 21 (above Large threshold) → flour is NOT in low stock list", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 21);
    expect(desk.getLowStockItems()).not.toContain("flour");
  });

  it("R14-d: all items at 0 → all 5 items are in low stock list", () => {
    const desk = createRationDesk();
    const low = desk.getLowStockItems();
    expect(low).toContain("flour");
    expect(low).toContain("rice");
    expect(low).toContain("sugar");
    expect(low).toContain("oil");
    expect(low).toContain("daal");
    expect(low).toHaveLength(5);
  });

  it("R14-e: all items above their Large threshold → low stock list is empty", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 21);
    desk.addStock("rice", 11);
    desk.addStock("sugar", 5);
    desk.addStock("oil", 5);
    desk.addStock("daal", 5);
    expect(desk.getLowStockItems()).toHaveLength(0);
  });

  it("R14-f: rice = 10 (exactly at Large threshold for rice) → rice is in low stock list", () => {
    const desk = createRationDesk();
    desk.addStock("rice", 10);
    expect(desk.getLowStockItems()).toContain("rice");
  });

  // ─── R15: Stock never goes below 0 ───────────────────────────────────────────

  it("R15-a: flour = 0, distribution that would reduce it below 0 is refused, stock stays at 0", () => {
    const desk = createRationDesk();
    // Register an eligible family (Small: needs flour 10 to distribute)
    desk.registerFamily(validFamily);
    // flour is 0 — distribution must be refused
    const result = desk.distribute("42101-1234567-1", "2026-12-14");
    expect(result.ok).toBe(false);
    expect(desk.getStock().flour).toBe(0);
  });

});
