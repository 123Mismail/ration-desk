import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ration Desk",
  description: "Monthly ration distribution for a welfare desk",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav style={{ display: "flex", gap: "16px", marginBottom: "24px", borderBottom: "1px solid #ddd", paddingBottom: "12px" }}>
          <a href="/">Home</a>
          <a href="/families">Families</a>
          <a href="/stock">Stock</a>
          <a href="/distribution">Distribution</a>
          <a href="/report">Report</a>
        </nav>
        {children}
      </body>
    </html>
  );
}
