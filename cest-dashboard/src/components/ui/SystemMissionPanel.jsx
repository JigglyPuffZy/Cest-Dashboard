import { Target, Zap, ShieldCheck, WifiOff, Users, Bell, BarChart3, BookOpen } from "lucide-react";
import { GlassCard } from "./PageHeader";

const WHY_POINTS = [
  {
    icon: Target,
    title: "One source of truth",
    detail: "Projects, budgets, equipment, and trainings for Region II live in one dashboard instead of scattered files.",
  },
  {
    icon: Zap,
    title: "Faster field reporting",
    detail: "Filters, charts, and a copy-ready briefing replace hours of spreadsheet hunting before meetings.",
  },
  {
    icon: ShieldCheck,
    title: "Controlled sharing",
    detail: "Guests wait for admin approval. Staff can disconnect a session instantly and keep an access log.",
  },
];

const UNIQUE_FEATURES = [
  { icon: Users, label: "Guest approval flow" },
  { icon: Bell, label: "Alerts + activity log" },
  { icon: WifiOff, label: "Admin offline queue" },
  { icon: BarChart3, label: "Province drill-down" },
  { icon: BookOpen, label: "STARBOOKS switch" },
];

export function SystemMissionPanel({ darkMode }) {
  const textMuted = darkMode ? "#94a3b8" : "#64748b";
  const textPrimary = darkMode ? "#f8fafc" : "#0f172a";

  return (
    <GlassCard darkMode={darkMode} className="p-6 sm:p-7">
      <div className="space-y-5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] mb-2" style={{ color: "#004A98" }}>
            Why this system exists
          </p>
          <h2 className="text-lg sm:text-xl font-bold tracking-tight text-balance" style={{ color: textPrimary }}>
            CEST 2.0 is the Region II command center for community science and technology work
          </h2>
          <p className="mt-2 text-sm leading-relaxed max-w-3xl" style={{ color: textMuted }}>
            Built so DOST staff can encode once, monitor coverage across Cagayan Valley, and share a read-only view
            with visitors — without losing control of the records.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {WHY_POINTS.map((point) => {
            const Icon = point.icon;
            return (
              <div
                key={point.title}
                className="rounded-2xl p-4 border transition-all duration-200 hover:-translate-y-0.5 kpi-card"
                style={{
                  background: darkMode ? "rgba(15, 23, 42, 0.45)" : "rgba(248, 250, 252, 0.9)",
                  borderColor: darkMode ? "rgba(148, 163, 184, 0.12)" : "rgba(226, 232, 240, 0.95)",
                }}
              >
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center mb-3"
                  style={{ background: "rgba(0, 74, 152, 0.1)" }}
                >
                  <Icon className="w-4 h-4" style={{ color: "#004A98" }} strokeWidth={2.25} />
                </div>
                <p className="text-sm font-semibold mb-1" style={{ color: textPrimary }}>
                  {point.title}
                </p>
                <p className="text-xs leading-relaxed" style={{ color: textMuted }}>
                  {point.detail}
                </p>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2">
          {UNIQUE_FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <span
                key={feat.label}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold border"
                style={{
                  background: darkMode ? "rgba(0, 74, 152, 0.16)" : "rgba(0, 74, 152, 0.06)",
                  borderColor: darkMode ? "rgba(0, 102, 204, 0.28)" : "rgba(0, 74, 152, 0.16)",
                  color: darkMode ? "#93c5fd" : "#004A98",
                }}
              >
                <Icon className="w-3 h-3" strokeWidth={2.5} />
                {feat.label}
              </span>
            );
          })}
        </div>
      </div>
    </GlassCard>
  );
}
