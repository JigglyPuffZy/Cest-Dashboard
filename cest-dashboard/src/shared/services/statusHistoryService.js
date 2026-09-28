const STORAGE_KEY = "cest_status_history";

function loadAll() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveAll(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* ignore */
  }
}

export const statusHistoryService = {
  recordChange({ projectId, projectName, fromStatus, toStatus, changedBy }) {
    if (!projectId || !toStatus || fromStatus === toStatus) return;
    const all = loadAll();
    const key = String(projectId);
    const entry = {
      id: `sh_${Date.now()}`,
      fromStatus: fromStatus || "Unknown",
      toStatus,
      changedBy: changedBy || "Staff",
      changedAt: new Date().toISOString(),
    };
    all[key] = [entry, ...(all[key] || [])].slice(0, 20);
    saveAll(all);
    return entry;
  },

  getHistory(projectId) {
    if (!projectId) return [];
    return loadAll()[String(projectId)] || [];
  },

  getRecent(limit = 10) {
    const all = loadAll();
    return Object.entries(all)
      .flatMap(([projectId, rows]) =>
        rows.map((row) => ({ ...row, projectId }))
      )
      .sort((a, b) => new Date(b.changedAt) - new Date(a.changedAt))
      .slice(0, limit);
  },
};
