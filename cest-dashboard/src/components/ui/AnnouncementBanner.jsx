import { useState } from "react";
import { Megaphone, X } from "lucide-react";

const DISMISS_KEY = "cest_announcement_dismissed_v1";

const ANNOUNCEMENTS = [
  {
    id: "v1",
    title: "CEST 2.0 workspace updates",
    message:
      "New tools: Reports, Monitoring in sidebar, bulk CSV import, saved filters, PDF exports, and staff roles (Admin / Encoder / Viewer).",
  },
];

export function AnnouncementBanner({ darkMode }) {
  const [visible, setVisible] = useState(() => {
    try {
      return localStorage.getItem(DISMISS_KEY) !== "1";
    } catch {
      return true;
    }
  });

  if (!visible || !ANNOUNCEMENTS.length) return null;
  const item = ANNOUNCEMENTS[0];

  return (
    <div
      className="mb-4 rounded-2xl border px-4 py-3 flex items-start gap-3"
      style={{
        background: darkMode ? "rgba(0, 102, 204, 0.12)" : "rgba(0, 74, 152, 0.06)",
        borderColor: darkMode ? "rgba(0, 102, 204, 0.25)" : "rgba(0, 74, 152, 0.15)",
      }}
    >
      <Megaphone className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "#004A98" }} />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-bold" style={{ color: darkMode ? "#93c5fd" : "#004A98" }}>
          {item.title}
        </p>
        <p className="text-xs mt-0.5 leading-relaxed" style={{ color: darkMode ? "#cbd5e1" : "#475569" }}>
          {item.message}
        </p>
      </div>
      <button
        type="button"
        onClick={() => {
          localStorage.setItem(DISMISS_KEY, "1");
          setVisible(false);
        }}
        className="p-1 rounded-lg shrink-0"
        style={{ color: darkMode ? "#94a3b8" : "#64748b" }}
        aria-label="Dismiss announcement"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
