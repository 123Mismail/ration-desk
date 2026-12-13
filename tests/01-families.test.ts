import { describe, it, expect } from "vitest";
import { createRationDesk, maskCnic } from "@/lib/ration-desk";

// Helper: a valid family input to reuse across tests
const validFamily = {
  name: "Ahmed Khan",
  cnic: "42101-1234567-1",
  phone: "03001234567",
  area: "Orangi",
  members: 4,
  income: 20000,
};

describe("Feature 1: Families", () => {

  // ─── R1: Name ───────────────────────────────────────────────────────────────

  it("R1-a: empty name is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, name: "" });
    expect(result.ok).toBe(false);
    expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
  });

  it("R1-b: name with only spaces is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, name: "   " });
    expect(result.ok).toBe(false);
    expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
  });

  it("R1-c: valid name Ahmed Khan is accepted", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, name: "Ahmed Khan" });
    expect(result.ok).toBe(true);
  });

  // ─── R2: CNIC format ────────────────────────────────────────────────────────

  it("R2-a: correct CNIC format is accepted", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, cnic: "42101-1234567-1" });
    expect(result.ok).toBe(true);
  });

  it("R2-b: CNIC with no dashes is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, cnic: "4210112345671" });
    expect(result.ok).toBe(false);
    expect(desk.getFamily("4210112345671")).toBeUndefined();
  });

  it("R2-c: CNIC with wrong segment lengths is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, cnic: "42101-123456-12" });
    expect(result.ok).toBe(false);
    expect(desk.getFamily("42101-123456-12")).toBeUndefined();
  });

  it("R2-d: CNIC with space instead of last dash is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, cnic: "42101-1234567 1" });
    expect(result.ok).toBe(false);
    expect(desk.getFamily("42101-1234567 1")).toBeUndefined();
  });

  // ─── R3: Phone ──────────────────────────────────────────────────────────────

  it("R3-a: valid phone (11 digits, starts with 03) is accepted", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, phone: "03001234567" });
    expect(result.ok).toBe(true);
  });

  it("R3-b: phone with 10 digits is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, phone: "0300123456" });
    expect(result.ok).toBe(false);
    expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
  });

  it("R3-c: phone not starting with 03 is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, phone: "04001234567" });
    expect(result.ok).toBe(false);
    expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
  });

  it("R3-d: phone with 12 digits is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, phone: "030012345678" });
    expect(result.ok).toBe(false);
    expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
  });

  // ─── R4: Area ───────────────────────────────────────────────────────────────

  it("R4-a: valid area Orangi is accepted", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, area: "Orangi" });
    expect(result.ok).toBe(true);
  });

  it("R4-b: valid area Naya Nazimabad is accepted", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, cnic: "42101-1234567-2", area: "Naya Nazimabad" });
    expect(result.ok).toBe(true);
  });

  it("R4-c: valid area Korangi is accepted", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, cnic: "42101-1234567-3", area: "Korangi" });
    expect(result.ok).toBe(true);
  });

  it("R4-d: valid area Lyari is accepted", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, cnic: "42101-1234567-4", area: "Lyari" });
    expect(result.ok).toBe(true);
  });

  it("R4-e: valid area Malir is accepted", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, cnic: "42101-1234567-5", area: "Malir" });
    expect(result.ok).toBe(true);
  });

  it("R4-f: invalid area Defence is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, area: "Defence" });
    expect(result.ok).toBe(false);
    expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
  });

  // ─── R5: Members (limits) ───────────────────────────────────────────────────

  it("R5-a: members = 1 (minimum) is accepted", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, members: 1 });
    expect(result.ok).toBe(true);
  });

  it("R5-b: members = 20 (maximum) is accepted", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, members: 20 });
    expect(result.ok).toBe(true);
  });

  it("R5-c: members = 0 (below minimum) is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, members: 0 });
    expect(result.ok).toBe(false);
    expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
  });

  it("R5-d: members = 21 (above maximum) is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, members: 21 });
    expect(result.ok).toBe(false);
    expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
  });

  it("R5-e: members = 2.5 (decimal) is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, members: 2.5 });
    expect(result.ok).toBe(false);
    expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
  });

  // ─── R6: Income ─────────────────────────────────────────────────────────────

  it("R6-a: income = 0 with 1 member is accepted and status is eligible", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, members: 1, income: 0 });
    expect(result).toMatchObject({ ok: true, status: "eligible" });
  });

  it("R6-b: income = 20000 (whole number) is accepted", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, income: 20000 });
    expect(result.ok).toBe(true);
  });

  it("R6-c: income = 20000.50 (decimal) is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, income: 20000.50 });
    expect(result.ok).toBe(false);
    expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
  });

  it("R6-d: income = -1000 (negative) is refused and nothing is saved", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, income: -1000 });
    expect(result.ok).toBe(false);
    expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
  });

  // ─── R7: Duplicate CNIC ─────────────────────────────────────────────────────

  it("R7-a: same CNIC registered twice is refused and original record is unchanged", () => {
    const desk = createRationDesk();
    desk.registerFamily({ ...validFamily, name: "Ahmed Khan" });
    const second = desk.registerFamily({ ...validFamily, name: "Different Name" });
    expect(second.ok).toBe(false);
    // original record is unchanged
    expect(desk.getFamily("42101-1234567-1")).toMatchObject({ name: "Ahmed Khan" });
  });

  // ─── R8: Eligibility (limits) ───────────────────────────────────────────────

  it("R8-a: 4 members, income 32000 (8000 per person exactly) → eligible and family is saved", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, members: 4, income: 32000 });
    expect(result).toMatchObject({ ok: true, status: "eligible" });
    expect(desk.getFamily("42101-1234567-1")).toMatchObject({ name: "Ahmed Khan", status: "eligible" });
  });

  it("R8-b: 4 members, income 31996 (7999 per person) → eligible", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, members: 4, income: 31996 });
    expect(result).toMatchObject({ ok: true, status: "eligible" });
  });

  it("R8-c: 4 members, income 32004 (8001 per person) → review", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, members: 4, income: 32004 });
    expect(result).toMatchObject({ ok: true, status: "review" });
  });

  it("R8-d: 4 members, income 40000 (10000 per person) → review", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, members: 4, income: 40000 });
    expect(result).toMatchObject({ ok: true, status: "review" });
  });

  it("R8-e: 4 members, income 48000 (12000 per person exactly) → review", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, members: 4, income: 48000 });
    expect(result).toMatchObject({ ok: true, status: "review" });
  });

  it("R8-f: 4 members, income 48004 (12001 per person) → not_eligible", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, members: 4, income: 48004 });
    expect(result).toMatchObject({ ok: true, status: "not_eligible" });
  });

  it("R8-g: 1 member, income 0 → eligible", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({ ...validFamily, members: 1, income: 0 });
    expect(result).toMatchObject({ ok: true, status: "eligible" });
  });

  // ─── R9: Masked CNIC ────────────────────────────────────────────────────────

  it("R9-a: maskCnic hides the middle 7 digits", () => {
    expect(maskCnic("42101-1234567-1")).toBe("42101-*******-1");
  });

  it("R9-b: maskCnic works for any valid CNIC not just one value", () => {
    expect(maskCnic("35202-9876543-2")).toBe("35202-*******-2");
  });

  // ─── R10: Reject on error saves nothing ─────────────────────────────────────

  it("R10-a: invalid area saves nothing — getFamily returns undefined", () => {
    const desk = createRationDesk();
    desk.registerFamily({ ...validFamily, area: "Gulshan" }); // invalid area
    expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
  });

  it("R10-b: CNIC with spaces saves nothing — getFamily returns undefined", () => {
    const desk = createRationDesk();
    desk.registerFamily({ ...validFamily, cnic: "42101 1234567 1" }); // spaces instead of dashes
    expect(desk.getFamily("42101 1234567 1")).toBeUndefined();
  });

});
