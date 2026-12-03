import { useEffect, useState } from "react";
import { Package, Archive, MapPin, Download } from "lucide-react";
import { db } from "../../shared/services/supabaseClient";
import { downloadCsv } from "../../shared/utils/helpers";

export function StarbooksReportsPage({ darkMode }) {
  const [units, setUnits] = useState([]);
  const [archived, setArchived] = useState([]);
  const [loading, setLoading] = useState(true);

  const ink = darkMode ? "#f1f5f9" : "#0b1b33";
  const muted = darkMode ? "#94a3b8" : "#5b6b82";
  const card = darkMode ? "rgba(18, 35, 59, 0.55)" : "#ffffff";
  const line = darkMode ? "#1f3350" : "#dde5f0";

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [active, arch] = await Promise.all([
          db.getActiveStarbooksUnits(),
          db.getArchivedStarbooksUnits(),
        ]);
        if (!mounted) return;
        setUnits(active || []);
        setArchived(arch || []);
      } catch (err) {
        console.error("STARBOOKS reports load error:", err);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const byProvince = units.reduce((acc, unit) => {
    const key = unit.province || unit.location || "Unspecified";
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const exportCsv = () => {
    downloadCsv(`starbooks-units-${new Date().toISOString().slice(0, 10)}.csv`, [
      ["Unit ID", "Location", "Province", "Status", "Deployed"],
      ...units.map((u) => [
        u.unit_id || u.id || "",
        u.location || u.municipality || "",
        u.province || "",
        u.status || "Active",
        u.deployment_date || u.created_at || "",
      ]),
    ]);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[240px] text-sm" style={{ color: muted }}>
        Loading STARBOOKS reports…
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          { label: "Active units", value: units.length, icon: Package, color: "#10b981" },
          { label: "Archived units", value: archived.length, icon: Archive, color: "#5b6b82" },
          { label: "Provinces covered", value: Object.keys(byProvince).length, icon: MapPin, color: "#004A98" },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="rounded-3xl border p-5" style={{ background: card, borderColor: line }}>
              <Icon className="w-5 h-5 mb-3" style={{ color: item.color }} />
              <p className="text-xs" style={{ color: muted }}>{item.label}</p>
              <p className="text-2xl font-bold mt-1" style={{ color: ink }}>{item.value}</p>
            </div>
          );
        })}
      </div>

      <div className="rounded-3xl border p-5" style={{ background: card, borderColor: line }}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-sm font-bold" style={{ color: ink }}>Units by province</h2>
          <button type="button" onClick={exportCsv} className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-white cest-btn-primary">
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>
        <div className="space-y-2">
          {Object.entries(byProvince).sort((a, b) => b[1] - a[1]).map(([province, count]) => (
            <div key={province} className="flex items-center justify-between py-2 border-b last:border-0" style={{ borderColor: line }}>
              <span className="text-sm font-medium" style={{ color: ink }}>{province}</span>
              <span className="text-sm font-bold tabular-nums" style={{ color: "#004A98" }}>{count}</span>
            </div>
          ))}
          {!Object.keys(byProvince).length && (
            <p className="text-sm" style={{ color: muted }}>No active STARBOOKS units found.</p>
          )}
        </div>
      </div>
    </div>
  );
}
