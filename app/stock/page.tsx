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

// Display labels and units for each item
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

// Small and Large package contents (R13)
const SMALL: Record<Item, number> = { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 };
const LARGE: Record<Item, number> = { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 };

const emptyForm = { item: ITEMS[0] as Item, quantity: "" };

export default function StockPage() {
  const [stock, setStock] = useState<Record<Item, number>>({
    flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0,
  });
  const [lowItems, setLowItems] = useState<Item[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  // Task 5: load from localStorage on mount
  useEffect(() => {
    const desk = getDesk();
    setStock(desk.getStock());
    setLowItems(desk.getLowStockItems());
  }, []);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);

    const desk = getDesk();
    const result = desk.addStock(form.item, Number(form.quantity));

    if (!result.ok) {
      setMessage({ ok: false, text: result.error });
      return;
    }

    // Task 5: save to localStorage, refresh state from desk
    saveDesk(desk);
    setStock(desk.getStock());
    setLowItems(desk.getLowStockItems());
    setForm(emptyForm);
    setMessage({ ok: true, text: `Added ${form.quantity} ${ITEM_UNIT[form.item]} of ${ITEM_LABEL[form.item]} to stock.` });
  }

  return (
    <main>
      <h1>Stock</h1>

      {/* Low stock warning banner — R14 */}
      {lowItems.length > 0 && (
        <div style={warningBannerStyle}>
          <strong>Low stock warning:</strong>{" "}
          {lowItems.map((item) => ITEM_LABEL[item]).join(", ")} {lowItems.length === 1 ? "is" : "are"} running low.
        </div>
      )}

      {/* Add stock form — R12 */}
      <section style={{ marginBottom: "32px" }}>
        <h2>Add Stock</h2>
        <form onSubmit={handleSubmit} style={{ display: "grid", gap: "12px", maxWidth: "400px" }}>

          <label>
            Item
            <select name="item" value={form.item} onChange={handleChange} style={inputStyle}>
              {ITEMS.map((item) => (
                <option key={item} value={item}>{ITEM_LABEL[item]}</option>
              ))}
            </select>
          </label>

          <label>
            Quantity ({ITEM_UNIT[form.item]})
            <input
              name="quantity"
              type="number"
              value={form.quantity}
              onChange={handleChange}
              placeholder="Whole number, e.g. 50"
              min={1}
              step={1}
              style={inputStyle}
            />
          </label>

          <button type="submit" style={buttonStyle}>Add Stock</button>
        </form>

        {/* Result message */}
        {message && (
          <p style={{
            marginTop: "12px",
            padding: "10px 14px",
            borderRadius: "6px",
            background: message.ok ? "#dcfce7" : "#fee2e2",
            color: message.ok ? "#1a7f37" : "#b91c1c",
            fontWeight: 500,
          }}>
            {message.text}
          </p>
        )}
      </section>

      {/* Current stock table — R11, R14 */}
      <section style={{ marginBottom: "32px" }}>
        <h2>Current Stock</h2>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px", maxWidth: "500px" }}>
          <thead>
            <tr style={{ background: "#f3f4f6", textAlign: "left" }}>
              <th style={thStyle}>Item</th>
              <th style={thStyle}>Quantity</th>
              <th style={thStyle}>Unit</th>
              <th style={thStyle}>Status</th>
            </tr>
          </thead>
          <tbody>
            {ITEMS.map((item) => {
              const isLow = lowItems.includes(item);
              return (
                <tr key={item} style={{ borderBottom: "1px solid #e5e7eb" }}>
                  <td style={tdStyle}>{ITEM_LABEL[item]}</td>
                  <td style={tdStyle}>{stock[item]}</td>
                  <td style={tdStyle}>{ITEM_UNIT[item]}</td>
                  <td style={tdStyle}>
                    <span style={{
                      padding: "2px 10px",
                      borderRadius: "12px",
                      fontSize: "12px",
                      fontWeight: 600,
                      background: isLow ? "#fee2e2" : "#dcfce7",
                      color: isLow ? "#b91c1c" : "#1a7f37",
                    }}>
                      {isLow ? "Low" : "OK"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {/* Package sizes panel — R13 */}
      <section>
        <h2>Package Sizes</h2>
        <p style={{ color: "#6b7280", fontSize: "14px", marginBottom: "12px" }}>
          What each family receives based on household size.
        </p>
        <div style={{ display: "flex", gap: "24px", flexWrap: "wrap" }}>

          {/* Small package */}
          <div style={packageCardStyle}>
            <h3 style={{ marginTop: 0, color: "#1d4ed8" }}>Small Package</h3>
            <p style={{ fontSize: "13px", color: "#6b7280", marginTop: "-8px" }}>1–4 members</p>
            <table style={{ width: "100%", fontSize: "14px", borderCollapse: "collapse" }}>
              <tbody>
                {ITEMS.map((item) => (
                  <tr key={item}>
                    <td style={{ padding: "4px 0" }}>{ITEM_LABEL[item]}</td>
                    <td style={{ padding: "4px 0", textAlign: "right", fontWeight: 600 }}>
                      {SMALL[item]} {ITEM_UNIT[item]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Large package */}
          <div style={packageCardStyle}>
            <h3 style={{ marginTop: 0, color: "#1d4ed8" }}>Large Package</h3>
            <p style={{ fontSize: "13px", color: "#6b7280", marginTop: "-8px" }}>5+ members</p>
            <table style={{ width: "100%", fontSize: "14px", borderCollapse: "collapse" }}>
              <tbody>
                {ITEMS.map((item) => (
                  <tr key={item}>
                    <td style={{ padding: "4px 0" }}>{ITEM_LABEL[item]}</td>
                    <td style={{ padding: "4px 0", textAlign: "right", fontWeight: 600 }}>
                      {LARGE[item]} {ITEM_UNIT[item]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>
      </section>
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
  padding: "10px 12px",
  fontWeight: 600,
  borderBottom: "2px solid #e5e7eb",
};

const tdStyle: React.CSSProperties = {
  padding: "10px 12px",
};

const warningBannerStyle: React.CSSProperties = {
  padding: "12px 16px",
  marginBottom: "24px",
  background: "#fef3c7",
  color: "#92400e",
  borderRadius: "8px",
  border: "1px solid #fcd34d",
  fontSize: "14px",
};

const packageCardStyle: React.CSSProperties = {
  padding: "16px 20px",
  border: "1px solid #e5e7eb",
  borderRadius: "8px",
  minWidth: "200px",
  background: "#f9fafb",
};
