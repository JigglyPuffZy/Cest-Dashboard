export function PageHeader({ eyebrow, title, description, actions, darkMode, className = "", actionsOnly = false }) {
  if (actionsOnly) {
    if (!actions) return null;
    return <div className={`flex flex-wrap gap-2 justify-end mb-5 ${className}`}>{actions}</div>;
  }

  return (
    <header
      className={`grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_auto] gap-5 items-end mb-7 ${className}`}
    >
      <div className="min-w-0">
        {eyebrow && (
          <p
            className="text-[11px] font-bold uppercase tracking-[0.18em] mb-2 flex items-center gap-2"
            style={{ color: "#004A98" }}
          >
            <span className="section-header-line inline-block" />
            {eyebrow}
          </p>
        )}
        <h1
          className="text-2xl sm:text-3xl font-bold tracking-tight text-balance"
          style={{ color: darkMode ? "#f8fafc" : "#0f172a" }}
        >
          {title}
        </h1>
        {description && (
          <p
            className="mt-2 text-sm leading-relaxed max-w-2xl"
            style={{ color: darkMode ? "#94a3b8" : "#64748b" }}
          >
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap gap-2 shrink-0">{actions}</div>}
    </header>
  );
}

export function SectionHeader({ title, description, darkMode, action, className = "" }) {
  return (
    <div className={`flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-5 ${className}`}>
      <div>
        <div className="section-header-line mb-3" />
        <h2 className="text-xl font-bold tracking-tight" style={{ color: darkMode ? "#f8fafc" : "#0f172a" }}>
          {title}
        </h2>
        {description && (
          <p className="text-sm mt-1" style={{ color: darkMode ? "#94a3b8" : "#64748b" }}>
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

export function GlassCard({ children, darkMode, className = "", style = {}, glow = false }) {
  return (
    <div
      className={`rounded-3xl border cest-glass-card ${glow ? "cest-glow-soft" : ""} ${className}`}
      style={{
        background: darkMode
          ? "linear-gradient(145deg, rgba(30, 41, 59, 0.88) 0%, rgba(15, 23, 42, 0.96) 100%)"
          : "linear-gradient(145deg, rgba(255, 255, 255, 0.98) 0%, rgba(248, 250, 252, 0.99) 100%)",
        borderColor: darkMode ? "rgba(148, 163, 184, 0.14)" : "rgba(226, 232, 240, 0.95)",
        boxShadow: darkMode
          ? "0 8px 32px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255,255,255,0.04)"
          : "0 8px 32px rgba(0, 74, 152, 0.07), inset 0 1px 0 rgba(255,255,255,0.95)",
        backdropFilter: "blur(12px)",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function StatCard({ label, value, icon: Icon, color = "#004A98", darkMode, hint, featured = false }) {
  if (featured) {
    return (
      <div className="rounded-3xl p-5 sm:p-6 cest-stat-hero kpi-card min-h-[140px] flex flex-col justify-between">
        <div
          className="w-11 h-11 rounded-2xl flex items-center justify-center"
          style={{ background: `${color}20`, boxShadow: `0 8px 24px ${color}22` }}
        >
          <Icon className="w-5 h-5" style={{ color }} strokeWidth={2.25} />
        </div>
        <div>
          <p className="text-xs font-medium mb-1" style={{ color: darkMode ? "#94a3b8" : "#64748b" }}>
            {label}
          </p>
          <p
            className="text-2xl sm:text-3xl font-bold tabular-nums tracking-tight"
            style={{ color: darkMode ? "#f8fafc" : "#0f172a" }}
          >
            {value}
          </p>
          {hint && (
            <p className="text-[10px] mt-1" style={{ color: darkMode ? "#64748b" : "#94a3b8" }}>
              {hint}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <GlassCard darkMode={darkMode} className="p-4 sm:p-5 kpi-card">
      <div className="flex flex-col gap-3">
        <div
          className="p-2.5 rounded-2xl shrink-0 w-fit"
          style={{ background: `${color}16` }}
        >
          <Icon className="w-5 h-5" style={{ color }} strokeWidth={2} />
        </div>
        <div className="min-w-0">
          <p
            className="text-[11px] sm:text-xs font-medium mb-1"
            style={{ color: darkMode ? "#94a3b8" : "#64748b" }}
          >
            {label}
          </p>
          <p
            className="text-xl sm:text-2xl font-bold tabular-nums tracking-tight truncate"
            style={{ color: darkMode ? "#f8fafc" : "#0f172a" }}
          >
            {value}
          </p>
          {hint && (
            <p className="text-[10px] mt-1" style={{ color: darkMode ? "#64748b" : "#94a3b8" }}>
              {hint}
            </p>
          )}
        </div>
      </div>
    </GlassCard>
  );
}
