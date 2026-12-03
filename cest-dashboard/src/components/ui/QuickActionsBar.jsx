import { FileText, BarChart3, Shield, Plus, Archive, GraduationCap, ArrowRight, Activity, FileSpreadsheet } from "lucide-react";

const ACTIONS = [
  { id: "dataentry", icon: Plus, label: "Add Record", hint: "New project or equipment", color: "#004A98", adminOnly: false, hideReadOnly: true },
  { id: "monitoring", icon: Activity, label: "Monitoring", hint: "Project status", color: "#06b6d4", adminOnly: false },
  { id: "analytics", icon: BarChart3, label: "Analytics", hint: "Provinces & budgets", color: "#8b5cf6", adminOnly: false },
  { id: "reports", icon: FileSpreadsheet, label: "Reports", hint: "PDF & CSV export", color: "#004A98", adminOnly: false },
  { id: "trainings", icon: GraduationCap, label: "Trainings", hint: "Capacity building", color: "#10b981", adminOnly: false },
  { id: "admin", icon: Shield, label: "User Access", hint: "Approve guests", color: "#f59e0b", adminOnly: true },
  { id: "archive", icon: Archive, label: "Archive", hint: "Restore records", color: "#5b6b82", adminOnly: false },
  { id: "dataentry", icon: FileText, label: "Browse Records", hint: "Search all entries", color: "#1f6fd1", adminOnly: false },
];

export function QuickActionsBar({ darkMode, onNavigate, canManageUsers = false, isReadOnly = false, className = "" }) {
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
            className="group text-left rounded-2xl p-3.5 border transition-all duration-200 hover:-translate-y-0.5 cest-action-chip"
            style={{
              background: darkMode ? "rgba(255, 255, 255, 0.04)" : "#f6f9fd",
              borderColor: darkMode ? "rgba(148,163,184,0.16)" : "rgba(11, 27, 51,0.06)",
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
            <p className="text-[13px] font-bold mb-0.5" style={{ color: darkMode ? "#f1f5f9" : "#0b1b33" }}>
              {action.label}
            </p>
            <p className="text-[11px] leading-snug" style={{ color: darkMode ? "#8a9bb3" : "#5b6b82" }}>
              {action.hint}
            </p>
          </button>
        );
      })}
    </div>
  );
}
