import { Modal, ModalPanel } from "./Modal";
import { X, Keyboard } from "lucide-react";

const SHORTCUTS = [
  { keys: ["Ctrl", "K"], action: "Open global search (projects & STARBOOKS)" },
  { keys: ["Esc"], action: "Close modals and search" },
  { keys: ["?"], action: "Open this shortcuts guide (from top bar)" },
];

export function KeyboardShortcutsModal({ isOpen, onClose, darkMode }) {
  if (!isOpen) return null;
  const ink = darkMode ? "#f8fafc" : "#0f172a";
  const muted = darkMode ? "#94a3b8" : "#64748b";
  const line = darkMode ? "#334155" : "#e2e8f0";

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalPanel darkMode={darkMode} className="max-w-md">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Keyboard className="w-5 h-5" style={{ color: "#004A98" }} />
            <h2 className="text-lg font-bold" style={{ color: ink }}>Keyboard shortcuts</h2>
          </div>
          <button type="button" onClick={onClose} className="p-1" style={{ color: muted }}>
            <X className="w-5 h-5" />
          </button>
        </div>
        <ul className="space-y-3">
          {SHORTCUTS.map((item) => (
            <li key={item.action} className="flex items-center justify-between gap-3 py-2 border-b" style={{ borderColor: line }}>
              <span className="text-sm" style={{ color: muted }}>{item.action}</span>
              <span className="flex gap-1 shrink-0">
                {item.keys.map((key) => (
                  <kbd
                    key={key}
                    className="px-2 py-0.5 rounded text-[10px] font-bold border"
                    style={{ background: darkMode ? "#1e293b" : "#f1f5f9", borderColor: line, color: ink }}
                  >
                    {key}
                  </kbd>
                ))}
              </span>
            </li>
          ))}
        </ul>
      </ModalPanel>
    </Modal>
  );
}
