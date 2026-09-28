import { FileText, BarChart3, Shield, Plus, Archive, GraduationCap, ArrowRight, Activity, FileSpreadsheet } from "lucide-react";

const ACTIONS = [
  { id: "dataentry", icon: Plus, label: "Add Record", hint: "New project or equipment", color: "#004A98", adminOnly: false, hideReadOnly: true },
  { id: "monitoring", icon: Activity, label: "Monitoring", hint: "Project status", color: "#06b6d4", adminOnly: false },
  { id: "analytics", icon: BarChart3, label: "Analytics", hint: "Provinces & budgets", color: "#8b5cf6", adminOnly: false },
  { id: "reports", icon: FileSpreadsheet, label: "Reports", hint: "PDF & CSV export", color: "#004A98", adminOnly: false },
  { id: "trainings", icon: GraduationCap, label: "Trainings", hint: "Capacity building", color: "#10b981", adminOnly: false },
  { id: "admin", icon: Shield, label: "User Access", hint: "Approve guests", color: "#f59e0b", adminOnly: true },
  { id: "archive", icon: Archive, label: "Archive", hint: "Restore records", color: "#64748b", adminOnly: false },
  { id: "dataentry", icon: FileText, label: "Browse Records", hint: "Search all entries", color: "#3b82f6", adminOnly: false },
];

export function QuickActionsBar({ darkMode, onNavigate, isAdmin = false, canManageUsers = false, isReadOnly = false, className = "" }) {
  if (!onNavigate) return null;

  const visible = ACTIONS.filter((action) => {
    if (action.adminOnly && !canManageUsers) return false;
    if (isReadOnly && action.hideReadOnly) return false;
    return true;
  });

  return (
    <div className={`grid grid-cols-2 sm:grid-cols-3 gap-2 ${className}`}>
      {visible.map((action) => {
        const Icon = action.icon;
        return (
          <button
            key={action.label}
            type="button"
            onClick={() => onNavigate(action.id)}
            className="group text-left rounded-2xl p-3 border transition-all duration-200 hover:-translate-y-0.5 cest-action-chip"
            style={{
              background: darkMode ? "rgba(15, 23, 42, 0.55)" : "#ffffff",
              borderColor: darkMode ? "#334155" : "#e2e8f0",
            }}
          >
            <div className="flex items-start justify-between gap-2 mb-2">
              <span
                className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: `${action.color}18` }}
              >
                <Icon className="w-4 h-4" style={{ color: action.color }} strokeWidth={2.25} />
              </span>
              <ArrowRight
                className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all"
                style={{ color: action.color }}
              />
            </div>
            <p className="text-xs font-bold mb-0.5" style={{ color: darkMode ? "#f8fafc" : "#0f172a" }}>
              {action.label}
            </p>
            <p className="text-[10px] leading-snug" style={{ color: darkMode ? "#64748b" : "#94a3b8" }}>
              {action.hint}
            </p>
          </button>
        );
      })}
    </div>
  );
}
