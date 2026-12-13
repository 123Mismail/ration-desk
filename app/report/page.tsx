"use client";

import { useEffect, useState } from "react";
import { createRationDesk, AREAS, ITEMS, maskCnic } from "@/lib/ration-desk";
import type { MonthlyReport } from "@/lib/ration-desk";

const STORAGE_KEY = "ration-desk";

function getDesk() {
  if (typeof window === "undefined") return createRationDesk();
  const saved = localStorage.getItem(STORAGE_KEY);
  return createRationDesk(saved ? JSON.parse(saved) : undefined);
}

function currentMonth() {
  return new Date().toISOString().slice(0, 7); // "2026-12"
}

const ITEM_LABEL = { flour: "Flour", rice: "Rice", sugar: "Sugar", oil: "Oil", daal: "Daal" };
const ITEM_UNIT = { flour: "kg", rice: "kg", sugar: "kg", oil: "L", daal: "kg" };

function buildCsv(month: string, report: MonthlyReport, notServedDetails: { cnic: string; name: string }[]): string {
  const rows: string[] = [
    `Month,${month}`,
    `Families Served,${report.familiesServed}`,
    "",
    "By Area",
    "Area,Families Served",
    ...AREAS.map((a) => `${a},${report.byArea[a]}`),
    "",
    "Stock Used",
    "Item,Amount,Unit",
    ...ITEMS.map((i) => `${ITEM_LABEL[i]},${report.stockUsed[i]},${ITEM_UNIT[i]}`),
    "",
    "Not Served (Eligible Families)",
    "Masked CNIC,Name",
    ...notServedDetails.map((f) => `${maskCnic(f.cnic)},${f.name}`),
  ];
  return rows.join("\n");
}

export default function ReportPage() {
  const [month, setMonth] = useState(currentMonth());
  const [report, setReport] = useState<MonthlyReport | null>(null);
  const [notServedDetails, setNotServedDetails] = useState<{ cnic: string; name: string }[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setMonth(currentMonth());
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const desk = getDesk();
    const r = desk.getMonthlyReport(month);
    setReport(r);
    // Enrich notServed CNICs with names for display
    setNotServedDetails(
      r.notServed.map((cnic) => {
        const fam = desk.getFamily(cnic);
        return { cnic, name: fam?.name ?? "" };
      })
    );
  }, [month, mounted]);

  function handleDownload() {
    if (!report) return;
    const csv = buildCsv(month, report, notServedDetails);
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ration-report-${month}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!mounted || !report) return null;

  return (
    <main>
      <h1>Monthly Report</h1>

      {/* Month picker */}
      <section style={{ marginBottom: "28px", display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
        <label style={{ fontWeight: 600 }}>
          Month
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            style={{ ...inputStyle, marginLeft: "10px", width: "auto" }}
          />
        </label>
        <button onClick={handleDownload} style={downloadButtonStyle}>
          Download CSV
        </button>
      </section>

      {/* Summary card */}
      <section style={{ marginBottom: "28px" }}>
        <div style={summaryCardStyle}>
          <div style={{ fontSize: "36px", fontWeight: 700, color: "#1d4ed8" }}>
            {report.familiesServed}
          </div>
          <div style={{ fontSize: "14px", color: "#6b7280", marginTop: "4px" }}>
            Families Served in {month}
          </div>
        </div>
      </section>

      <div style={{ display: "flex", gap: "32px", flexWrap: "wrap", alignItems: "flex-start" }}>

        {/* By area table */}
        <section style={{ flex: "1", minWidth: "220px", marginBottom: "28px" }}>
          <h2>By Area</h2>
          <table style={tableStyle}>
            <thead>
              <tr style={{ background: "#f3f4f6" }}>
                <th style={thStyle}>Area</th>
                <th style={{ ...thStyle, textAlign: "right" }}>Families Served</th>
              </tr>
            </thead>
            <tbody>
              {AREAS.map((area) => (
                <tr key={area} style={{ borderBottom: "1px solid #e5e7eb" }}>
                  <td style={tdStyle}>{area}</td>
                  <td style={{ ...tdStyle, textAlign: "right", fontWeight: report.byArea[area] > 0 ? 600 : 400 }}>
                    {report.byArea[area]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* Stock used table */}
        <section style={{ flex: "1", minWidth: "220px", marginBottom: "28px" }}>
          <h2>Stock Used</h2>
          <table style={tableStyle}>
            <thead>
              <tr style={{ background: "#f3f4f6" }}>
                <th style={thStyle}>Item</th>
                <th style={{ ...thStyle, textAlign: "right" }}>Amount</th>
                <th style={{ ...thStyle, textAlign: "right" }}>Unit</th>
              </tr>
            </thead>
            <tbody>
              {ITEMS.map((item) => (
                <tr key={item} style={{ borderBottom: "1px solid #e5e7eb" }}>
                  <td style={tdStyle}>{ITEM_LABEL[item]}</td>
                  <td style={{ ...tdStyle, textAlign: "right", fontWeight: report.stockUsed[item] > 0 ? 600 : 400 }}>
                    {report.stockUsed[item]}
                  </td>
                  <td style={{ ...tdStyle, textAlign: "right", color: "#6b7280" }}>
                    {ITEM_UNIT[item]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

      </div>

      {/* Not served table */}
      <section>
        <h2>
          Eligible Families Not Served
          {notServedDetails.length > 0 && (
            <span style={{
              marginLeft: "10px", fontSize: "14px", fontWeight: 400,
              background: "#fee2e2", color: "#b91c1c",
              padding: "2px 10px", borderRadius: "12px",
            }}>
              {notServedDetails.length}
            </span>
          )}
        </h2>
        {notServedDetails.length === 0 ? (
          <p style={{ color: "#1a7f37", fontWeight: 500 }}>All eligible families were served this month.</p>
        ) : (
          <table style={{ ...tableStyle, maxWidth: "480px" }}>
            <thead>
              <tr style={{ background: "#f3f4f6" }}>
                <th style={thStyle}>CNIC</th>
                <th style={thStyle}>Name</th>
              </tr>
            </thead>
            <tbody>
              {notServedDetails.map((f) => (
                <tr key={f.cnic} style={{ borderBottom: "1px solid #e5e7eb" }}>
                  <td style={tdStyle}>{maskCnic(f.cnic)}</td>
                  <td style={tdStyle}>{f.name}</td>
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
  padding: "8px 10px",
  border: "1px solid #d1d5db",
  borderRadius: "6px",
  fontSize: "14px",
};

const downloadButtonStyle: React.CSSProperties = {
  padding: "9px 18px",
  background: "#059669",
  color: "#fff",
  border: "none",
  borderRadius: "6px",
  fontSize: "14px",
  fontWeight: 600,
  cursor: "pointer",
};

const summaryCardStyle: React.CSSProperties = {
  display: "inline-block",
  padding: "20px 32px",
  border: "1px solid #e5e7eb",
  borderRadius: "10px",
  background: "#eff6ff",
  textAlign: "center",
};

const tableStyle: React.CSSProperties = {
  width: "100%",
  borderCollapse: "collapse",
  fontSize: "14px",
};

const thStyle: React.CSSProperties = {
  padding: "10px 12px",
  fontWeight: 600,
  borderBottom: "2px solid #e5e7eb",
  textAlign: "left",
};

const tdStyle: React.CSSProperties = {
  padding: "10px 12px",
};
