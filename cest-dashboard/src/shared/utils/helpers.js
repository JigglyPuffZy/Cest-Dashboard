export const fmt = (v) => (v ? `₱${Number(v).toLocaleString("en-PH")}` : "₱0");

export const formatCurrencyShort = (value) => {
  if (value >= 1_000_000) return `₱${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `₱${(value / 1_000).toFixed(0)}k`;
  return `₱${value}`;
};

export const getStatusColor = (status, darkMode = false) => {
  const colors = {
    Ongoing: darkMode 
      ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" 
      : "text-emerald-700 bg-emerald-50 border-emerald-200",
    Liquidated: darkMode 
      ? "text-amber-400 bg-amber-500/10 border-amber-500/20" 
      : "text-amber-700 bg-amber-50 border-amber-200",
    Finished: darkMode 
      ? "text-blue-400 bg-blue-500/10 border-blue-500/20" 
      : "text-blue-700 bg-blue-50 border-blue-200"
  };
  return colors[status] || colors.Finished;
};

export const getCardStyle = (darkMode = false) => ({
  background: darkMode ? '#0d1a2e' : '#ffffff',
  border: `1px solid ${darkMode ? 'rgba(148, 163, 184, 0.12)' : 'rgba(11, 27, 51, 0.07)'}`,
  boxShadow: darkMode
    ? '0 1px 2px rgba(0, 0, 0, 0.3), 0 16px 40px -20px rgba(0, 0, 0, 0.6)'
    : '0 1px 2px rgba(11, 27, 51, 0.04), 0 12px 32px -16px rgba(0, 40, 90, 0.18)',
});

export function buildRegionBriefing({
  budget = 0,
  projectCount = 0,
  ongoing = 0,
  finished = 0,
  municipalities = 0,
  barangays = 0,
  equipmentUnits = 0,
  pendingGuests = 0,
}) {
  const date = new Date().toLocaleDateString("en-PH", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  return [
    `CEST 2.0 · DOST Region II briefing — ${date}`,
    `Total budget: ${fmt(budget)}`,
    `Projects: ${projectCount} (${ongoing} ongoing · ${finished} finished/liquidated)`,
    `Coverage: ${municipalities} municipalities · ${barangays} barangays`,
    `Equipment units: ${equipmentUnits}`,
    pendingGuests > 0 ? `Pending guest requests: ${pendingGuests}` : null,
    "Source: CEST 2.0 Dashboard",
  ]
    .filter(Boolean)
    .join("\n");
}

export function downloadCsv(filename, rows) {
  const csv = rows
    .map((row) =>
      row
        .map((cell) => {
          const value = cell == null ? "" : String(cell);
          if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
          return value;
        })
        .join(",")
    )
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function parseCsvText(text) {
  const lines = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n").filter((l) => l.trim());
  if (!lines.length) return [];
  const parseRow = (line) => {
    const cells = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i += 1;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === "," && !inQuotes) {
        cells.push(current.trim());
        current = "";
      } else {
        current += ch;
      }
    }
    cells.push(current.trim());
    return cells;
  };
  const headers = parseRow(lines[0]).map((h) => h.toLowerCase().replace(/\s+/g, "_"));
  return lines.slice(1).map((line) => {
    const values = parseRow(line);
    const row = {};
    headers.forEach((h, i) => {
      row[h] = values[i] ?? "";
    });
    return row;
  });
}

export function openRegionReportPDF({
  title = "CEST 2.0 Region II Report",
  subtitle = "DOST Region II · Cagayan Valley",
  summaryRows = [],
  tableHeaders = [],
  tableRows = [],
}) {
  const summaryHtml = summaryRows
    .map(
      (row) =>
        `<div class="stat"><div class="stat-label">${row.label}</div><div class="stat-value">${row.value}</div></div>`
    )
    .join("");
  const tableHead = tableHeaders.map((h) => `<th>${h}</th>`).join("");
  const tableBody = tableRows
    .map((row) => `<tr>${row.map((cell) => `<td>${cell ?? ""}</td>`).join("")}</tr>`)
    .join("");

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/><title>${title}</title>
<style>
  body{font-family:'Segoe UI',Arial,sans-serif;background:#f1f5f9;margin:0;color:#0b1b33;}
  @media print{body{background:#fff;}.no-print{display:none!important;}}
  .wrap{max-width:900px;margin:28px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 8px 32px rgba(0,74,152,0.12);}
  .head{background:linear-gradient(135deg,#004A98,#0066CC);color:#fff;padding:28px 32px;}
  .head h1{margin:0 0 6px;font-size:22px;} .head p{margin:0;opacity:.85;font-size:13px;}
  .toolbar{padding:12px 32px;background:#f1f5f9;border-bottom:1px solid #dde5f0;}
  .print-btn{background:#004A98;color:#fff;border:none;border-radius:8px;padding:8px 16px;font-weight:700;cursor:pointer;}
  .body{padding:24px 32px 32px;}
  .stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin-bottom:24px;}
  .stat{background:#f1f5f9;border:1px solid #dde5f0;border-radius:12px;padding:14px;}
  .stat-label{font-size:10px;font-weight:700;color:#5b6b82;text-transform:uppercase;letter-spacing:.06em;}
  .stat-value{font-size:20px;font-weight:800;color:#004A98;margin-top:4px;}
  table{width:100%;border-collapse:collapse;font-size:12px;}
  th,td{border:1px solid #dde5f0;padding:8px 10px;text-align:left;}
  th{background:#004A98;color:#fff;}
  tr:nth-child(even){background:#f1f5f9;}
  .foot{padding:14px 32px;background:#0b1b33;color:rgba(255,255,255,.65);font-size:10px;display:flex;justify-content:space-between;}
</style></head><body>
<div class="wrap">
  <div class="head"><h1>${title}</h1><p>${subtitle}</p></div>
  <div class="toolbar no-print"><button class="print-btn" onclick="window.print()">Print / Save as PDF</button></div>
  <div class="body">
    <div class="stats">${summaryHtml}</div>
    ${tableHeaders.length ? `<table><thead><tr>${tableHead}</tr></thead><tbody>${tableBody}</tbody></table>` : ""}
  </div>
  <div class="foot"><span>DOST Region II · CEST 2.0 Dashboard</span><span>Generated ${new Date().toLocaleString("en-PH")}</span></div>
</div></body></html>`;
  const blob = new Blob([html], { type: "text/html" });
  window.open(URL.createObjectURL(blob), "_blank");
}
