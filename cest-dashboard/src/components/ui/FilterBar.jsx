import { Search, RefreshCw } from "lucide-react";

export function getFilterInputStyle(darkMode) {
  return {
    background: darkMode ? "#12233b" : "#f1f5f9",
    color: darkMode ? "#f1f5f9" : "#0b1b33",
    border: `1px solid ${darkMode ? "#1f3350" : "#dde5f0"}`,
  };
}

export function FilterSelect({ darkMode, value, onChange, children, className = "" }) {
  const inputStyle = getFilterInputStyle(darkMode);
  return (
    <select
      value={value}
      onChange={onChange}
      className={`w-full sm:w-auto sm:min-w-[140px] px-4 py-3 rounded-xl text-sm outline-none cursor-pointer transition-colors focus:ring-2 focus:ring-blue-500/30 ${className}`}
      style={inputStyle}
    >
      {children}
    </select>
  );
}

export function FilterBar({
  darkMode,
  searchValue,
  onSearchChange,
  placeholder = "Search...",
  children,
  onRefresh,
  refreshLabel = "Refresh",
  resultText,
  className = "",
}) {
  const inputStyle = getFilterInputStyle(darkMode);

  return (
    <div className={`mb-5 ${className}`}>
      <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
        <div className="relative flex-1 min-w-0 w-full">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
            style={{ color: darkMode ? "#5b6b82" : "#94a3b8" }}
          />
          <input
            type="search"
            placeholder={placeholder}
            value={searchValue}
            onChange={onSearchChange}
            className="w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none transition-colors focus:ring-2 focus:ring-blue-500/30"
            style={inputStyle}
          />
        </div>
        {children}
        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-colors hover:opacity-90 focus:ring-2 focus:ring-blue-500/30 shrink-0"
            style={inputStyle}
            title={refreshLabel}
          >
            <RefreshCw className="w-4 h-4 shrink-0" style={{ color: "#1f6fd1" }} />
            <span style={{ color: darkMode ? "#cbd5e1" : "#475569" }}>{refreshLabel}</span>
          </button>
        )}
      </div>
      {resultText && (
        <p className="mt-3 text-xs sm:text-sm" style={{ color: darkMode ? "#94a3b8" : "#5b6b82" }}>
          {resultText}
        </p>
      )}
    </div>
  );
}
