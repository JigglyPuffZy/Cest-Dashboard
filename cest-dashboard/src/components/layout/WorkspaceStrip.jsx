const PAGE_META = {
  dashboard: {
    title: "Home",
    description: "Your Region II overview — numbers, charts, and quick actions in one place.",
  },
  analytics: {
    title: "Analytics",
    description: "Drill from provinces down to cities and barangays.",
  },
  dataentry: {
    title: "Records",
    description: "Add, search, and manage CEST projects and equipment.",
  },
  trainings: {
    title: "Trainings",
    description: "Track training activities and beneficiary counts.",
  },
  archive: {
    title: "Archive",
    description: "Restore deleted records or remove them permanently.",
  },
  admin: {
    title: "User Access",
    description: "Approve guests, review activity, and manage sessions.",
  },
  monitoring: {
    title: "Monitoring",
    description: "Follow project status across Region II.",
  },
  starbooks: {
    title: "STARBOOKS Inventory",
    description: "Manage STARBOOKS units across Region II.",
  },
  "starbooks-archive": {
    title: "STARBOOKS Archive",
    description: "Review archived STARBOOKS units.",
  },
  "starbooks-docs": {
    title: "Documentation",
    description: "Installation photos and field documentation.",
  },
  reports: {
    title: "Reports",
    description: "Export PDF summaries and CSV data for DOST reporting.",
  },
  help: {
    title: "Help & Guide",
    description: "What the system is for, all features, and how to use them — step by step.",
  },
  "starbooks-reports": {
    title: "STARBOOKS Reports",
    description: "Unit counts by province and CSV export.",
  },
  "starbooks-map": {
    title: "Deployment Map",
    description: "View STARBOOKS unit locations across Region II on an interactive map.",
  },
};

export function WorkspaceStrip({ activePage, darkMode, isStarbooks }) {
  const meta = PAGE_META[activePage] || {
    title: isStarbooks ? "STARBOOKS" : "CEST 2.0",
    description: "DOST Region II workspace",
  };

  return (
    <div
      className="mb-6 rounded-2xl border px-5 py-4 sm:px-6 sm:py-5 cest-mesh-bg"
      style={{
        background: darkMode
          ? "linear-gradient(135deg, rgba(15,23,42,0.9) 0%, rgba(30,41,59,0.75) 100%)"
          : "linear-gradient(135deg, rgba(255,255,255,0.98) 0%, rgba(248,250,252,0.95) 100%)",
        borderColor: darkMode ? "#1e293b" : "#e2e8f0",
      }}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p
            className="text-[10px] font-bold uppercase tracking-[0.2em] mb-1.5"
            style={{ color: "#004A98" }}
          >
            {isStarbooks ? "STARBOOKS workspace" : "CEST workspace"}
          </p>
          <h1
            className="text-xl sm:text-2xl font-bold tracking-tight"
            style={{ color: darkMode ? "#f8fafc" : "#0f172a" }}
          >
            {meta.title}
          </h1>
          <p className="text-sm mt-1 max-w-2xl" style={{ color: darkMode ? "#94a3b8" : "#64748b" }}>
            {meta.description}
          </p>
        </div>
        <div
          className="hidden sm:flex items-center gap-2 rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide border"
          style={{
            background: darkMode ? "rgba(16,185,129,0.1)" : "rgba(16,185,129,0.08)",
            borderColor: darkMode ? "rgba(16,185,129,0.25)" : "rgba(16,185,129,0.2)",
            color: "#10b981",
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          Live data
        </div>
      </div>
    </div>
  );
}
