import { useMemo } from "react";
import { FileSpreadsheet, Printer, Download, TrendingUp, Building2, Package } from "lucide-react";
import { transformProjects } from "../../shared/utils/dataTransform";
import { fmt, downloadCsv, openRegionReportPDF } from "../../shared/utils/helpers";
import { getAllProvinces } from "../../shared/data/regionII";
import { statusHistoryService } from "../../shared/services/statusHistoryService";

export function ReportsPage({ projects = [], equipment = [], darkMode, readOnly = false }) {
  const transformed = useMemo(() => transformProjects(projects), [projects]);
  const ink = darkMode ? "#f8fafc" : "#0f172a";
  const muted = darkMode ? "#94a3b8" : "#64748b";
  const card = darkMode ? "rgba(30, 41, 59, 0.55)" : "#ffffff";
  const line = darkMode ? "#334155" : "#e2e8f0";

  const totalBudget = transformed.reduce((s, p) => s + Number(p.amountFunded || 0), 0);
  const ongoing = transformed.filter((p) => p.status?.toLowerCase() === "ongoing").length;
  const finished = transformed.filter((p) => ["finished", "liquidated"].includes(p.status?.toLowerCase())).length;
  const equipmentUnits = (equipment || []).reduce((s, e) => s + Number(e.units || 0), 0);
  const recentStatus = statusHistoryService.getRecent(8);

  const provinceRows = getAllProvinces().map((province) => {
    const rows = transformed.filter(
      (p) => (p.province || "").toLowerCase() === province.name.toLowerCase()
    );
    return {
      province: province.name,
      projects: rows.length,
      budget: rows.reduce((s, p) => s + Number(p.amountFunded || 0), 0),
    };
  });

  const exportProjectsCsv = () => {
    downloadCsv(`cest-projects-${new Date().toISOString().slice(0, 10)}.csv`, [
      ["Project", "Year", "Province", "Municipality", "Barangay", "Status", "Budget", "Components"],
      ...transformed.map((p) => [
        p.project || "",
        p.year || "",
        p.province || "",
        p.municipality || "",
        p.community || "",
        p.status || "",
        p.amountFunded || 0,
        (p.components || []).join("; "),
      ]),
    ]);
  };

  const exportProvinceCsv = () => {
    downloadCsv(`cest-by-province-${new Date().toISOString().slice(0, 10)}.csv`, [
      ["Province", "Projects", "Total Budget"],
      ...provinceRows.map((r) => [r.province, r.projects, r.budget]),
    ]);
  };

  const openPdf = () => {
    openRegionReportPDF({
      title: "CEST 2.0 Region II Summary Report",
      summaryRows: [
        { label: "Total budget", value: fmt(totalBudget) },
        { label: "Projects", value: transformed.length },
        { label: "Ongoing", value: ongoing },
        { label: "Finished / Liquidated", value: finished },
        { label: "Equipment units", value: equipmentUnits },
      ],
      tableHeaders: ["Province", "Projects", "Budget"],
      tableRows: provinceRows.map((r) => [r.province, r.projects, fmt(r.budget)]),
    });
  };

  const cards = [
    { label: "Total budget", value: fmt(totalBudget), icon: TrendingUp, color: "#004A98" },
    { label: "Projects", value: transformed.length, icon: Building2, color: "#3b82f6" },
    { label: "Equipment units", value: equipmentUnits, icon: Package, color: "#10b981" },
  ];

  return (
    <div className="w-full min-w-0 space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {cards.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="rounded-3xl border p-5" style={{ background: card, borderColor: line }}>
              <Icon className="w-5 h-5 mb-3" style={{ color: item.color }} />
              <p className="text-xs font-medium" style={{ color: muted }}>{item.label}</p>
              <p className="text-2xl font-bold mt-1" style={{ color: ink }}>{item.value}</p>
            </div>
          );
        })}
      </div>

      <div className="rounded-3xl border p-5" style={{ background: card, borderColor: line }}>
        <h2 className="text-sm font-bold mb-4" style={{ color: ink }}>Export reports</h2>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={openPdf} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white cest-btn-primary">
            <Printer className="w-4 h-4" /> Print / PDF summary
          </button>
          <button type="button" onClick={exportProjectsCsv} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border" style={{ borderColor: line, color: ink }}>
            <Download className="w-4 h-4" /> All projects CSV
          </button>
          <button type="button" onClick={exportProvinceCsv} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border" style={{ borderColor: line, color: ink }}>
            <FileSpreadsheet className="w-4 h-4" /> By province CSV
          </button>
        </div>
        {readOnly && (
          <p className="text-xs mt-3" style={{ color: muted }}>View-only mode — exports are still available for approved guests.</p>
        )}
      </div>

      {recentStatus.length > 0 && (
        <div className="rounded-3xl border p-5" style={{ background: card, borderColor: line }}>
          <h2 className="text-sm font-bold mb-3" style={{ color: ink }}>Recent status changes</h2>
          <div className="space-y-2">
            {recentStatus.map((row) => (
              <div key={row.id} className="flex flex-wrap items-center justify-between gap-2 text-xs py-2 border-b last:border-0" style={{ borderColor: line, color: muted }}>
                <span>Project #{row.projectId}: {row.fromStatus} → <strong style={{ color: ink }}>{row.toStatus}</strong></span>
                <span>{row.changedBy} · {new Date(row.changedAt).toLocaleString("en-PH")}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
