"use client";

import { useEffect, useState } from "react";
import { createRationDesk, ITEMS } from "@/lib/ration-desk";
import type { Item } from "@/lib/ration-desk";

const STORAGE_KEY = "ration-desk";

function getDesk() {
  if (typeof window === "undefined") return createRationDesk();
  const saved = localStorage.getItem(STORAGE_KEY);
  return createRationDesk(saved ? JSON.parse(saved) : undefined);
}

function saveDesk(desk: ReturnType<typeof createRationDesk>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(desk.getData()));
}

const ITEM_LABEL: Record<Item, string> = {
  flour: "Flour",
  rice: "Rice",
  sugar: "Sugar",
  oil: "Oil",
  daal: "Daal",
};

const ITEM_UNIT: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "L",
  daal: "kg",
};

// Today's date in YYYY-MM-DD format for the default date value
function todayString() {
  return new Date().toISOString().slice(0, 10);
}

const emptyForm = { cnic: "", date: todayString() };

type SlipData = {
  slip: string;
  package: Record<Item, number>;
};

export default function DistributionPage() {
  const [form, setForm] = useState(emptyForm);
  const [result, setResult] = useState<{ ok: true; data: SlipData } | { ok: false; error: string } | null>(null);
  const [mounted, setMounted] = useState(false);

  // Task 4: load from localStorage on mount
  useEffect(() => {
    setMounted(true);
    // Reset form date after mount so it uses client-side date
    setForm((prev) => ({ ...prev, date: todayString() }));
  }, []);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setResult(null);

    const desk = getDesk();
    const res = desk.distribute(form.cnic, form.date);

    if (!res.ok) {
      setResult({ ok: false, error: res.error });
      return;
    }

    // Task 4: save to localStorage after successful distribution
    saveDesk(desk);
    setResult({ ok: true, data: { slip: res.slip, package: res.package } });
    setForm((prev) => ({ ...prev, cnic: "" }));
  }

  if (!mounted) return null;

  return (
    <main>
      <h1>Distribution</h1>

      {/* Give Ration form */}
      <section style={{ marginBottom: "32px" }}>
        <h2>Give Ration</h2>
        <form onSubmit={handleSubmit} style={{ display: "grid", gap: "12px", maxWidth: "400px" }}>

          <label>
            Family CNIC
            <input
              name="cnic"
              value={form.cnic}
              onChange={handleChange}
              placeholder="42101-1234567-1"
              style={inputStyle}
            />
          </label>

          <label>
            Distribution date
            <input
              name="date"
              type="date"
              value={form.date}
              onChange={handleChange}
              style={inputStyle}
            />
          </label>

          <button type="submit" style={buttonStyle}>Give Ration</button>
        </form>

        {/* Error message */}
        {result && !result.ok && (
          <p style={{
            marginTop: "12px",
            padding: "10px 14px",
            borderRadius: "6px",
            background: "#fee2e2",
            color: "#b91c1c",
            fontWeight: 500,
          }}>
            {result.error}
          </p>
        )}
      </section>

      {/* Slip card */}
      {result && result.ok && (
        <section>
          <h2>Ration Slip</h2>
          <div style={slipCardStyle}>
            {/* Slip header */}
            <div style={{ borderBottom: "2px solid #1d4ed8", paddingBottom: "12px", marginBottom: "16px" }}>
              <h3 style={{ margin: 0, color: "#1d4ed8", fontSize: "18px" }}>
                SMIT Ration Desk
              </h3>
              <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#6b7280" }}>
                Distribution Receipt
              </p>
            </div>

            {/* Slip details parsed from the slip string */}
            <pre style={{
              fontFamily: "monospace",
              fontSize: "14px",
              lineHeight: "1.7",
              margin: 0,
              whiteSpace: "pre-wrap",
            }}>
              {result.data.slip}
            </pre>

            {/* Package breakdown table */}
            <div style={{ marginTop: "16px", borderTop: "1px solid #e5e7eb", paddingTop: "12px" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
                <thead>
                  <tr style={{ background: "#eff6ff" }}>
                    <th style={thStyle}>Item</th>
                    <th style={{ ...thStyle, textAlign: "right" }}>Quantity</th>
                    <th style={{ ...thStyle, textAlign: "right" }}>Unit</th>
                  </tr>
                </thead>
                <tbody>
                  {ITEMS.map((item) => (
                    <tr key={item} style={{ borderBottom: "1px solid #e5e7eb" }}>
                      <td style={tdStyle}>{ITEM_LABEL[item]}</td>
                      <td style={{ ...tdStyle, textAlign: "right", fontWeight: 600 }}>
                        {result.data.package[item]}
                      </td>
                      <td style={{ ...tdStyle, textAlign: "right", color: "#6b7280" }}>
                        {ITEM_UNIT[item]}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Print button */}
            <button
              onClick={() => window.print()}
              style={{ ...buttonStyle, marginTop: "16px", background: "#059669" }}
            >
              Print Slip
            </button>
          </div>
        </section>
      )}
    </main>
  );
}

const inputStyle: React.CSSProperties = {
  display: "block",
  width: "100%",
  padding: "8px 10px",
  marginTop: "4px",
  border: "1px solid #d1d5db",
  borderRadius: "6px",
  fontSize: "14px",
  boxSizing: "border-box",
};

const buttonStyle: React.CSSProperties = {
  padding: "10px 20px",
  background: "#1d4ed8",
  color: "#fff",
  border: "none",
  borderRadius: "6px",
  fontSize: "15px",
  fontWeight: 600,
  cursor: "pointer",
};

const thStyle: React.CSSProperties = {
  padding: "8px 12px",
  fontWeight: 600,
  borderBottom: "2px solid #e5e7eb",
  textAlign: "left",
};

const tdStyle: React.CSSProperties = {
  padding: "8px 12px",
};

const slipCardStyle: React.CSSProperties = {
  maxWidth: "480px",
  padding: "24px",
  border: "2px solid #1d4ed8",
  borderRadius: "10px",
  background: "#fff",
  boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
};
