import { useState, useCallback } from "react";

const STORAGE_KEY = "cest_recent_items";
const MAX_ITEMS = 12;

function loadItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function useRecentItems() {
  const [items, setItems] = useState(loadItems);

  const pushRecent = useCallback((entry) => {
    if (!entry?.id || !entry?.label) return;
    setItems((prev) => {
      const next = [
        { ...entry, visitedAt: new Date().toISOString() },
        ...prev.filter((i) => !(i.id === entry.id && i.type === entry.type)),
      ].slice(0, MAX_ITEMS);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const clearRecent = useCallback(() => {
    setItems([]);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return { recentItems: items, pushRecent, clearRecent };
}
