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
    <div className="mb-6 px-1 pt-2">
      <p className="ds-eyebrow mb-1.5" style={{ color: darkMode ? "#7cb2f5" : "#004A98" }}>
        {isStarbooks ? "STARBOOKS workspace" : "CEST workspace"}
      </p>
      <h1 className="text-2xl sm:text-3xl font-extrabold" style={{ color: darkMode ? "#f1f5f9" : "#0b1b33" }}>
        {meta.title}
      </h1>
      <p className="text-sm mt-1.5 max-w-2xl" style={{ color: darkMode ? "#94a3b8" : "#5b6b82" }}>
        {meta.description}
      </p>
    </div>
  );
}
