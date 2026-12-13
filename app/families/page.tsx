"use client";

import { useEffect, useState } from "react";
import { createRationDesk, maskCnic, AREAS } from "@/lib/ration-desk";
import type { Family, Status } from "@/lib/ration-desk";

const STORAGE_KEY = "ration-desk";

function getDesk() {
  if (typeof window === "undefined") return createRationDesk();
  const saved = localStorage.getItem(STORAGE_KEY);
  return createRationDesk(saved ? JSON.parse(saved) : undefined);
}

function saveDesk(desk: ReturnType<typeof createRationDesk>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(desk.getData()));
}

const statusLabel: Record<Status, string> = {
  eligible: "Eligible",
  review: "Review",
  not_eligible: "Not Eligible",
};

const statusColor: Record<Status, string> = {
  eligible: "#1a7f37",
  review: "#b45309",
  not_eligible: "#b91c1c",
};

const statusBg: Record<Status, string> = {
  eligible: "#dcfce7",
  review: "#fef3c7",
  not_eligible: "#fee2e2",
};

const emptyForm = {
  name: "",
  cnic: "",
  phone: "",
  area: AREAS[0],
  members: "",
  income: "",
};

export default function FamiliesPage() {
  const [families, setFamilies] = useState<Family[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  // Task 6: load from localStorage on mount
  useEffect(() => {
    const desk = getDesk();
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const data = JSON.parse(saved) as { families?: Family[] };
      setFamilies(data.families ?? []);
    }
  }, []);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);

    const desk = getDesk();
    const result = desk.registerFamily({
      name: form.name,
      cnic: form.cnic,
      phone: form.phone,
      area: form.area,
      members: Number(form.members),
      income: Number(form.income),
    });

    if (!result.ok) {
      setMessage({ ok: false, text: result.error });
      return;
    }

    // Task 6: save to localStorage
    saveDesk(desk);
    const saved = localStorage.getItem(STORAGE_KEY);
    const data = JSON.parse(saved!) as { families?: Family[] };
    setFamilies(data.families ?? []);
    setForm(emptyForm);
    setMessage({ ok: true, text: `Family registered as ${statusLabel[result.status]}.` });
  }

  return (
    <main>
      <h1>Families</h1>

      {/* Registration form */}
      <section style={{ marginBottom: "32px" }}>
        <h2>Register a Family</h2>
        <form onSubmit={handleSubmit} style={{ display: "grid", gap: "12px", maxWidth: "480px" }}>

          <label>
            Head of family name
            <input name="name" value={form.name} onChange={handleChange}
              placeholder="e.g. Ahmed Khan" style={inputStyle} />
          </label>

          <label>
            CNIC
            <input name="cnic" value={form.cnic} onChange={handleChange}
              placeholder="42101-1234567-1" style={inputStyle} />
          </label>

          <label>
            Phone
            <input name="phone" value={form.phone} onChange={handleChange}
              placeholder="03001234567" style={inputStyle} />
          </label>

          <label>
            Area
            <select name="area" value={form.area} onChange={handleChange} style={inputStyle}>
              {AREAS.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </label>

          <label>
            Number of family members
            <input name="members" type="number" value={form.members} onChange={handleChange}
              placeholder="1–20" min={1} max={20} style={inputStyle} />
          </label>

          <label>
            Monthly income (Rs)
            <input name="income" type="number" value={form.income} onChange={handleChange}
              placeholder="e.g. 20000" min={0} style={inputStyle} />
          </label>

          <button type="submit" style={buttonStyle}>Register</button>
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

      {/* Families list */}
      <section>
        <h2>Registered Families ({families.length})</h2>
        {families.length === 0 ? (
          <p style={{ color: "#6b7280" }}>No families registered yet.</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
            <thead>
              <tr style={{ background: "#f3f4f6", textAlign: "left" }}>
                <th style={thStyle}>Name</th>
                <th style={thStyle}>CNIC</th>
                <th style={thStyle}>Area</th>
                <th style={thStyle}>Members</th>
                <th style={thStyle}>Status</th>
              </tr>
            </thead>
            <tbody>
              {families.map((f) => (
                <tr key={f.cnic} style={{ borderBottom: "1px solid #e5e7eb" }}>
                  <td style={tdStyle}>{f.name}</td>
                  <td style={tdStyle}>{maskCnic(f.cnic)}</td>
                  <td style={tdStyle}>{f.area}</td>
                  <td style={tdStyle}>{f.members}</td>
                  <td style={tdStyle}>
                    <span style={{
                      padding: "2px 10px",
                      borderRadius: "12px",
                      fontSize: "12px",
                      fontWeight: 600,
                      background: statusBg[f.status],
                      color: statusColor[f.status],
                    }}>
                      {statusLabel[f.status]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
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
