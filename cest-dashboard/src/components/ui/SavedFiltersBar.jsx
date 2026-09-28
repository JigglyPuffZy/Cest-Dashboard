import { BookmarkPlus, RotateCcw } from "lucide-react";

export function SavedFiltersBar({
  darkMode,
  presets = [],
  onSavePreset,
  onApplyPreset,
  onDeletePreset,
  onReset,
  saveLabel = "Save filter",
}) {
  const muted = darkMode ? "#94a3b8" : "#64748b";
  const line = darkMode ? "#334155" : "#e2e8f0";

  const handleSave = () => {
    const name = window.prompt("Name this filter preset:");
    if (name) onSavePreset?.(name);
  };

  return (
    <div className="flex flex-wrap items-center gap-2 mb-4">
      <button
        type="button"
        onClick={handleSave}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border"
        style={{ borderColor: line, color: "#004A98" }}
      >
        <BookmarkPlus className="w-3.5 h-3.5" />
        {saveLabel}
      </button>
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border"
          style={{ borderColor: line, color: muted }}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      )}
      {presets.map((preset) => (
        <span key={preset.id} className="inline-flex items-center rounded-lg border overflow-hidden" style={{ borderColor: line }}>
          <button
            type="button"
            onClick={() => onApplyPreset?.(preset.id)}
            className="px-2.5 py-1.5 text-xs font-semibold"
            style={{ color: darkMode ? "#e2e8f0" : "#0f172a" }}
          >
            {preset.name}
          </button>
          <button
            type="button"
            onClick={() => onDeletePreset?.(preset.id)}
            className="px-2 py-1.5 text-[10px] border-l"
            style={{ borderColor: line, color: muted }}
            aria-label={`Remove ${preset.name}`}
          >
            ×
          </button>
        </span>
      ))}
    </div>
  );
}
