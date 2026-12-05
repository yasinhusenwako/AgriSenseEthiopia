import { useState } from "react";
import { ArrowRight, CalendarDays, FileDown, Printer } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useApp } from "../app/context";
import { Card, PageHeader, SectionTitle } from "../components/ui";
import { crops, markets, roleMeta } from "../data/mockData";
import { downloadCsv } from "../lib/download";
import type { Role } from "../types";

const reportsByRole: Record<Role, string[]> = {
  farmer: [
    "Harvest history",
    "Crop quantity summary",
    "Storage information",
    "Risk assessment summary",
    "Selling scenario comparisons",
  ],
  cooperative: [
    "Member harvest summary",
    "Crop distribution",
    "Cooperative quantities",
    "Storage and risk summary",
    "Market comparisons",
  ],
  extension: ["Assigned farmer summary", "Monitored batches", "Risk alerts", "Advisory activity"],
  admin: [
    "User statistics",
    "Crop and market records",
    "Data quality summary",
    "Platform activity",
  ],
};

const monthlyQuantity = [
  { m: "Jan", v: 26 },
  { m: "Feb", v: 31 },
  { m: "Mar", v: 29 },
  { m: "Apr", v: 38 },
  { m: "May", v: 49 },
];

export function ReportsPage() {
  const { role, notify } = useApp();
  const [cropFilter, setCropFilter] = useState("All crops");
  const [locationFilter, setLocationFilter] = useState("All locations");
  const [date, setDate] = useState("2025-05-31");

  const exportReport = (name = "agrisense-role-report") =>
    downloadCsv(
      `${name.toLowerCase().replace(/ /g, "-")}.csv`,
      ["Report", "Role", "Crop filter", "Location filter", "End date"],
      reportsByRole[role].map((report) => [
        report,
        roleMeta[role].label,
        cropFilter,
        locationFilter,
        date,
      ]),
    );

  return (
    <div>
      <PageHeader
        eyebrow={`${roleMeta[role].label} analytics`}
        title="Reports & analytics"
        description="Generate role-appropriate demonstration summaries using local frontend data."
        action={
          <div className="button-group">
            <button className="secondary-button" onClick={() => window.print()}>
              <Printer size={15} /> Print
            </button>
            <button className="primary-button" onClick={() => exportReport()}>
              <FileDown size={15} /> Export sample
            </button>
          </div>
        }
      />
      <Card className="filter-card">
        <div className="filter-row">
          <label className="compact-date">
            <CalendarDays size={16} />
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
          <select value={cropFilter} onChange={(e) => setCropFilter(e.target.value)}>
            <option>All crops</option>
            {crops.map((c) => (
              <option key={c.id}>{c.name}</option>
            ))}
          </select>
          <select value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)}>
            <option>All locations</option>
            {markets.map((m) => (
              <option key={m.id}>{m.name}</option>
            ))}
          </select>
          <button
            className="secondary-button"
            onClick={() => notify(`Reports filtered by ${cropFilter} · ${locationFilter}`)}
          >
            Apply filters
          </button>
        </div>
      </Card>
      <div className="report-grid">
        {reportsByRole[role].map((r, i) => (
          <Card key={r} className="report-card">
            <div className={`report-icon c${i % 4}`}>
              <FileDown size={20} />
            </div>
            <div>
              <h3>{r}</h3>
              <p>Illustrative report based on current demonstration records.</p>
              <span>Updated 22 May 2025</span>
            </div>
            <button aria-label={`Export ${r}`} onClick={() => exportReport(r)}>
              <ArrowRight size={17} />
            </button>
          </Card>
        ))}
      </div>
      <Card>
        <SectionTitle
          title="Quantity trend"
          subtitle="Monthly illustrative harvest quantity · tonnes"
        />
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyQuantity}>
              <CartesianGrid stroke="#e8eee9" vertical={false} />
              <XAxis dataKey="m" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} />
              <Tooltip />
              <Bar dataKey="v" fill="#15803d" radius={[6, 6, 0, 0]} barSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
