import { useState } from "react";
import { DocumentationPage } from "./DocumentationPage";
import { StarbooksArchivePage } from "./StarbooksArchivePage";
import { StarbooksInventorySimple } from "./StarbooksInventorySimple";
import { StarbooksReportsPage } from "./StarbooksReportsPage";
import { StarbooksMapPage } from "./StarbooksMapPage";

export const StarbooksPage = ({ darkMode, activePage = "starbooks", readOnly = false }) => {
  return (
    <div className="w-full min-w-0 space-y-6">
      {activePage === "starbooks-docs" ? (
        <DocumentationPage darkMode={darkMode} readOnly={readOnly} />
      ) : activePage === "starbooks-archive" ? (
        <StarbooksArchivePage darkMode={darkMode} readOnly={readOnly} />
      ) : activePage === "starbooks-reports" ? (
        <StarbooksReportsPage darkMode={darkMode} />
      ) : activePage === "starbooks-map" ? (
        <StarbooksMapPage darkMode={darkMode} readOnly={readOnly} />
      ) : activePage === "starbooks" ? (
        <StarbooksInventorySimple darkMode={darkMode} readOnly={readOnly} />
      ) : (
        <div className="flex items-center justify-center min-h-[320px] rounded-3xl border p-8" style={{ borderColor: darkMode ? "#334155" : "#e2e8f0" }}>
          <p className="text-sm" style={{ color: darkMode ? "#94a3b8" : "#64748b" }}>
            This STARBOOKS section is not available yet.
          </p>
        </div>
      )}
    </div>
  );
};
