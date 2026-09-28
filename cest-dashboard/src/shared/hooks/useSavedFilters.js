import { useState, useEffect, useCallback } from "react";

export function useSavedFilters(storageKey, defaults = {}) {
  const [filters, setFiltersState] = useState(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? { ...defaults, ...JSON.parse(raw) } : { ...defaults };
    } catch {
      return { ...defaults };
    }
  });

  const [presets, setPresets] = useState(() => {
    try {
      const raw = localStorage.getItem(`${storageKey}_presets`);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(filters));
    } catch {
      /* ignore quota errors */
    }
  }, [storageKey, filters]);

  const setFilters = useCallback((patch) => {
    setFiltersState((prev) => (typeof patch === "function" ? patch(prev) : { ...prev, ...patch }));
  }, []);

  const resetFilters = useCallback(() => {
    setFiltersState({ ...defaults });
  }, [defaults]);

  const savePreset = useCallback(
    (name) => {
      const label = name?.trim();
      if (!label) return false;
      const next = [
        { id: `preset_${Date.now()}`, name: label, filters: { ...filters } },
        ...presets.filter((p) => p.name !== label),
      ].slice(0, 8);
      setPresets(next);
      localStorage.setItem(`${storageKey}_presets`, JSON.stringify(next));
      return true;
    },
    [filters, presets, storageKey]
  );

  const applyPreset = useCallback((presetId) => {
    const preset = presets.find((p) => p.id === presetId);
    if (!preset) return;
    setFiltersState({ ...defaults, ...preset.filters });
  }, [presets, defaults]);

  const deletePreset = useCallback(
    (presetId) => {
      const next = presets.filter((p) => p.id !== presetId);
      setPresets(next);
      localStorage.setItem(`${storageKey}_presets`, JSON.stringify(next));
    },
    [presets, storageKey]
  );

  return {
    filters,
    setFilters,
    resetFilters,
    presets,
    savePreset,
    applyPreset,
    deletePreset,
  };
}
