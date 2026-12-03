const inkOf = (darkMode) => (darkMode ? "#f1f5f9" : "#0b1b33");
const mutedOf = (darkMode) => (darkMode ? "#94a3b8" : "#5b6b82");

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
          <p className="ds-eyebrow mb-2" style={{ color: darkMode ? "#7cb2f5" : "#004A98" }}>
            {eyebrow}
          </p>
        )}
        <h1 className="text-2xl sm:text-3xl font-extrabold text-balance" style={{ color: inkOf(darkMode) }}>
          {title}
        </h1>
        {description && (
          <p className="mt-2 text-sm leading-relaxed max-w-2xl" style={{ color: mutedOf(darkMode) }}>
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
        <h2 className="text-xl font-extrabold" style={{ color: inkOf(darkMode) }}>
          {title}
        </h2>
        {description && (
          <p className="text-sm mt-1 max-w-2xl" style={{ color: mutedOf(darkMode) }}>
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

export function GlassCard({ children, darkMode: _darkMode, className = "", style = {}, glow = false }) {
  return (
    <div
      className={`ds-card ${glow ? "cest-mesh-bg" : ""} ${className}`}
      style={style}
    >
      {children}
    </div>
  );
}

export function StatCard({ label, value, icon: Icon, color = "#004A98", darkMode, hint, featured = false }) {
  if (featured) {
    return (
      <div
        className="rounded-[1.25rem] p-5 sm:p-6 min-h-[150px] flex flex-col justify-between text-white h-full relative overflow-hidden"
        style={{
          background: "linear-gradient(150deg, #0a2a52 0%, #004A98 60%, #0a63c4 100%)",
          boxShadow: "0 18px 40px -18px rgba(0, 74, 152, 0.75)",
        }}
      >
        <div
          aria-hidden="true"
          className="absolute -right-10 -top-10 w-40 h-40 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(255,255,255,0.18), transparent 65%)" }}
        />
        <div className="w-10 h-10 rounded-xl flex items-center justify-center relative" style={{ background: "rgba(255,255,255,0.14)" }}>
          <Icon className="w-5 h-5" strokeWidth={2.25} aria-hidden="true" />
        </div>
        <div className="relative">
          <p className="text-xs font-semibold mb-1" style={{ color: "rgba(255,255,255,0.75)" }}>
            {label}
          </p>
          <p className="text-3xl sm:text-4xl font-extrabold tabular-nums tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
            {value}
          </p>
          {hint && (
            <p className="text-[11px] mt-1" style={{ color: "rgba(255,255,255,0.65)" }}>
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
        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${color}1a` }}>
          <Icon className="w-[18px] h-[18px]" style={{ color }} strokeWidth={2.25} aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold mb-1" style={{ color: mutedOf(darkMode) }}>
            {label}
          </p>
          <p
            className="text-xl sm:text-2xl font-extrabold tabular-nums tracking-tight truncate"
            style={{ color: inkOf(darkMode), fontFamily: "var(--font-display)" }}
          >
            {value}
          </p>
          {hint && (
            <p className="text-[11px] mt-1" style={{ color: darkMode ? "#64748b" : "#8493a8" }}>
              {hint}
            </p>
          )}
        </div>
      </div>
    </GlassCard>
  );
}
