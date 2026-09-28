import { useState } from "react";
import { Upload, X, FileSpreadsheet, AlertCircle } from "lucide-react";
import { Modal, ModalPanel } from "./Modal";
import { parseCsvText } from "../../shared/utils/helpers";

const TEMPLATE_HEADERS = [
  "project_title",
  "year",
  "province",
  "municipality",
  "community",
  "status",
  "amount_funded",
  "components",
];

export function BulkImportModal({ isOpen, onClose, onImport, darkMode }) {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [importing, setImporting] = useState(false);

  const ink = darkMode ? "#f8fafc" : "#0f172a";
  const muted = darkMode ? "#94a3b8" : "#64748b";
  const line = darkMode ? "#334155" : "#e2e8f0";

  const handleFile = async (file) => {
    setError("");
    try {
      const text = await file.text();
      const parsed = parseCsvText(text);
      if (!parsed.length) {
        setError("No data rows found in the file.");
        setRows([]);
        return;
      }
      setRows(parsed);
    } catch {
      setError("Could not read that file. Use a CSV export.");
      setRows([]);
    }
  };

  const handleImport = async () => {
    if (!rows.length) return;
    setImporting(true);
    try {
      await onImport(rows);
      setRows([]);
      onClose();
    } catch (err) {
      setError(err.message || "Import failed.");
    } finally {
      setImporting(false);
    }
  };

  const downloadTemplate = () => {
    const csv = [
      TEMPLATE_HEADERS.join(","),
      "Sample CEST Project,2024,Cagayan,Tuguegarao City,Sample Barangay,Ongoing,500000,livelihood",
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cest-project-import-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalPanel darkMode={darkMode} className="max-w-lg">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold" style={{ color: ink }}>Bulk import projects</h2>
            <p className="text-sm mt-1" style={{ color: muted }}>
              Upload a CSV file to add multiple CEST projects at once.
            </p>
          </div>
          <button type="button" onClick={onClose} className="p-1 rounded-lg" style={{ color: muted }}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <button
          type="button"
          onClick={downloadTemplate}
          className="mb-4 text-xs font-semibold underline"
          style={{ color: "#004A98" }}
        >
          Download CSV template
        </button>

        <label
          className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-8 cursor-pointer transition-colors hover:border-[#004A98]"
          style={{ borderColor: line, background: darkMode ? "#1e293b" : "#f8fafc" }}
        >
          <Upload className="w-8 h-8" style={{ color: "#004A98" }} />
          <span className="text-sm font-semibold" style={{ color: ink }}>Choose CSV file</span>
          <span className="text-xs" style={{ color: muted }}>Columns: project_title, year, province, municipality, community, status, amount_funded, components</span>
          <input
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
        </label>

        {error && (
          <div className="mt-4 flex items-start gap-2 p-3 rounded-xl text-xs" style={{ background: "rgba(239,68,68,0.1)", color: "#ef4444" }}>
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        {rows.length > 0 && (
          <div className="mt-4 rounded-xl border p-3" style={{ borderColor: line }}>
            <div className="flex items-center gap-2 mb-2">
              <FileSpreadsheet className="w-4 h-4" style={{ color: "#004A98" }} />
              <span className="text-sm font-semibold" style={{ color: ink }}>
                {rows.length} row{rows.length === 1 ? "" : "s"} ready to import
              </span>
            </div>
            <p className="text-xs truncate" style={{ color: muted }}>
              Preview: {rows[0].project_title || rows[0].project || "—"}
            </p>
          </div>
        )}

        <div className="flex gap-2 mt-6">
          <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-xl text-sm font-semibold border" style={{ borderColor: line, color: muted }}>
            Cancel
          </button>
          <button
            type="button"
            disabled={!rows.length || importing}
            onClick={handleImport}
            className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white cest-btn-primary disabled:opacity-50"
          >
            {importing ? "Importing…" : `Import ${rows.length || ""}`}
          </button>
        </div>
      </ModalPanel>
    </Modal>
  );
}
