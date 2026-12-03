import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import { MapPin, Loader2, Navigation, Save, ExternalLink } from "lucide-react";
import { supabase } from "../../shared/services/supabaseClient";
import {
  MAP_ATTRIBUTION,
  MAP_TILE_URL,
  resolveUnitPosition,
  spreadPinPosition,
} from "../../shared/services/geocodingService";
import { FilterBar, FilterSelect } from "../../components/ui/FilterBar";
import { PROVINCE_CENTERS } from "../../shared/data/regionIICenters";

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const STATUS_COLORS = {
  active: "#10b981",
  inactive: "#5b6b82",
  maintenance: "#f59e0b",
  decommissioned: "#ef4444",
};

function statusColor(status) {
  const key = String(status || "active").toLowerCase();
  return STATUS_COLORS[key] || "#004A98";
}

function makePinIcon(color) {
  return L.divIcon({
    className: "cest-map-pin",
    html: `<span style="
      display:block;width:14px;height:14px;border-radius:50%;
      background:${color};border:2px solid #fff;
      box-shadow:0 2px 8px rgba(0,0,0,0.35);
    "></span>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  });
}

export function StarbooksMapPage({ darkMode, readOnly = false }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersLayerRef = useRef(null);

  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [resolving, setResolving] = useState(false);
  const [resolveProgress, setResolveProgress] = useState({ done: 0, total: 0 });
  const [searchQuery, setSearchQuery] = useState("");
  const [provinceFilter, setProvinceFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [mapReady, setMapReady] = useState(false);
  const [placedUnits, setPlacedUnits] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [savingId, setSavingId] = useState(null);

  const ink = darkMode ? "#f1f5f9" : "#0b1b33";
  const muted = darkMode ? "#94a3b8" : "#5b6b82";
  const card = darkMode ? "rgba(18, 35, 59, 0.55)" : "#ffffff";
  const line = darkMode ? "#1f3350" : "#dde5f0";

  const provinceOptions = useMemo(
    () => ["all", ...Object.values(PROVINCE_CENTERS).map((p) => p.label)],
    []
  );

  const loadUnits = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("starbooks_units")
        .select("*")
        .or("is_archived.is.null,is_archived.eq.false")
        .order("province", { ascending: true });

      if (error) throw error;
      setUnits(data || []);
    } catch (err) {
      console.error("Error loading STARBOOKS units for map:", err);
      setUnits([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUnits();
  }, [loadUnits]);

  const filteredUnits = useMemo(() => {
    return units.filter((unit) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        (unit.institution_name || "").toLowerCase().includes(q) ||
        (unit.location || "").toLowerCase().includes(q) ||
        (unit.municipality || "").toLowerCase().includes(q) ||
        (unit.province || "").toLowerCase().includes(q);

      const matchesProvince =
        provinceFilter === "all" ||
        (unit.province || "").toLowerCase() === provinceFilter.toLowerCase();

      const matchesStatus =
        statusFilter === "all" ||
        String(unit.status || "").toLowerCase() === statusFilter.toLowerCase();

      return matchesSearch && matchesProvince && matchesStatus;
    });
  }, [units, searchQuery, provinceFilter, statusFilter]);

  useEffect(() => {
    let cancelled = false;

    async function placeUnits() {
      if (!filteredUnits.length) {
        setPlacedUnits([]);
        return;
      }

      setResolving(true);
      setResolveProgress({ done: 0, total: filteredUnits.length });

      const groups = {};
      const resolved = [];

      for (let i = 0; i < filteredUnits.length; i += 1) {
        if (cancelled) return;
        const unit = filteredUnits[i];
        const pos = await resolveUnitPosition(unit);
        const groupKey = `${pos.lat.toFixed(4)}|${pos.lng.toFixed(4)}|${pos.precision}`;
        if (!groups[groupKey]) groups[groupKey] = [];
        groups[groupKey].push({ unit, pos });
        setResolveProgress({ done: i + 1, total: filteredUnits.length });
      }

      Object.values(groups).forEach((group) => {
        group.forEach(({ unit, pos }, index) => {
          const spread = spreadPinPosition(pos.lat, pos.lng, index, group.length, pos.precision);
          resolved.push({
            unit,
            lat: spread.lat,
            lng: spread.lng,
            precision: pos.precision,
            source: pos.source,
            label: pos.label,
          });
        });
      });

      if (!cancelled) {
        setPlacedUnits(resolved);
        setResolving(false);
      }
    }

    placeUnits();
    return () => {
      cancelled = true;
    };
  }, [filteredUnits]);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const map = L.map(mapRef.current, {
      center: [17.2, 121.6],
      zoom: 7,
      scrollWheelZoom: true,
    });

    L.tileLayer(MAP_TILE_URL, {
      attribution: MAP_ATTRIBUTION,
      maxZoom: 18,
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    setMapReady(true);

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
      setMapReady(false);
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer || !mapReady) return;

    layer.clearLayers();
    const bounds = [];

    placedUnits.forEach(({ unit, lat, lng, precision, label }) => {
      const color = statusColor(unit.status);
      const marker = L.marker([lat, lng], { icon: makePinIcon(color) });
      const title = unit.institution_name || unit.location || "STARBOOKS Unit";
      const precisionLabel =
        precision === "exact"
          ? "Exact GPS"
          : precision === "address"
            ? "Geocoded (address)"
            : precision === "municipality"
              ? "Geocoded (municipality)"
              : "Approximate";

      marker.bindPopup(`
        <div style="min-width:200px;font-family:Inter,sans-serif;font-size:13px;line-height:1.45">
          <strong style="color:#004A98">${title}</strong><br/>
          <span style="color:#5b6b82">${unit.municipality || "—"}, ${unit.province || "—"}</span><br/>
          <span style="display:inline-block;margin-top:6px;padding:2px 8px;border-radius:999px;background:${color}22;color:${color};font-size:11px;font-weight:700">${unit.status || "Unknown"}</span>
          <p style="margin:8px 0 0;font-size:11px;color:#5b6b82">${precisionLabel}${label ? ` · ${label}` : ""}</p>
        </div>
      `);

      marker.on("click", () => setSelectedId(unit.id));
      marker.addTo(layer);
      bounds.push([lat, lng]);
    });

    if (bounds.length === 1) {
      map.setView(bounds[0], 12);
    } else if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 11 });
    } else {
      map.setView([17.2, 121.6], 7);
    }
  }, [placedUnits, mapReady]);

  const stats = useMemo(() => {
    const exact = placedUnits.filter((p) => p.precision === "exact").length;
    return {
      total: filteredUnits.length,
      onMap: placedUnits.length,
      exact,
      approximate: placedUnits.length - exact,
    };
  }, [filteredUnits.length, placedUnits]);

  const selectedPlacement = placedUnits.find((p) => p.unit.id === selectedId);

  const saveCoordinates = async (placement) => {
    if (readOnly || !placement) return;
    setSavingId(placement.unit.id);
    try {
      const { error } = await supabase
        .from("starbooks_units")
        .update({
          latitude: placement.lat,
          longitude: placement.lng,
          geocoded_at: new Date().toISOString(),
          geocode_source: "nominatim",
        })
        .eq("id", placement.unit.id);

      if (error) throw error;

      setUnits((prev) =>
        prev.map((u) =>
          u.id === placement.unit.id
            ? {
                ...u,
                latitude: placement.lat,
                longitude: placement.lng,
                geocode_source: "nominatim",
              }
            : u
        )
      );
      alert("Coordinates saved for this unit.");
    } catch (err) {
      console.error(err);
      alert(
        err.message?.includes("column")
          ? "Run the SQL migration first (add latitude/longitude columns), then try again."
          : `Failed to save coordinates: ${err.message}`
      );
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="w-full min-w-0 space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Units shown", value: stats.total, color: "#004A98" },
          { label: "On map", value: stats.onMap, color: "#1f6fd1" },
          { label: "Exact GPS", value: stats.exact, color: "#10b981" },
          { label: "Approximate", value: stats.approximate, color: "#f59e0b" },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border p-4"
            style={{ background: card, borderColor: line }}
          >
            <p className="text-[10px] font-bold uppercase tracking-wide" style={{ color: muted }}>
              {item.label}
            </p>
            <p className="text-2xl font-bold mt-1" style={{ color: item.color }}>
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <FilterBar
        darkMode={darkMode}
        searchValue={searchQuery}
        onSearchChange={(e) => setSearchQuery(e.target.value)}
        placeholder="Search institution, location, municipality..."
        onRefresh={loadUnits}
        refreshLabel="Refresh"
      >
        <FilterSelect
          darkMode={darkMode}
          value={provinceFilter}
          onChange={(e) => setProvinceFilter(e.target.value)}
        >
          {provinceOptions.map((p) => (
            <option key={p} value={p}>
              {p === "all" ? "All provinces" : p}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect
          darkMode={darkMode}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All statuses</option>
          <option value="Active">Active</option>
          <option value="Maintenance">Maintenance</option>
          <option value="Inactive">Inactive</option>
          <option value="Decommissioned">Decommissioned</option>
        </FilterSelect>
      </FilterBar>

      <div
        className="rounded-2xl border overflow-hidden relative"
        style={{ borderColor: line, background: card }}
      >
        {(loading || resolving) && (
          <div
            className="absolute inset-0 z-[500] flex flex-col items-center justify-center gap-2"
            style={{ background: darkMode ? "rgba(11, 27, 51,0.75)" : "rgba(255,255,255,0.85)" }}
          >
            <Loader2 className="w-8 h-8 animate-spin" style={{ color: "#004A98" }} />
            <p className="text-sm font-medium" style={{ color: ink }}>
              {loading ? "Loading units…" : `Placing pins… ${resolveProgress.done}/${resolveProgress.total}`}
            </p>
            {!loading && (
              <p className="text-xs max-w-sm text-center px-4" style={{ color: muted }}>
                Using free OpenStreetMap Nominatim geocoding (1 req/sec). Results are cached locally.
              </p>
            )}
          </div>
        )}

        <div ref={mapRef} className="w-full h-[min(520px,65vh)] z-0" />

        <div
          className="px-4 py-2 text-[10px] border-t flex flex-wrap items-center gap-3"
          style={{ borderColor: line, color: muted }}
        >
          <span className="flex items-center gap-1">
            <MapPin className="w-3 h-3" /> Map data © OpenStreetMap — free, no API key
          </span>
          {Object.entries(STATUS_COLORS).map(([key, color]) => (
            <span key={key} className="inline-flex items-center gap-1 capitalize">
              <span className="w-2 h-2 rounded-full" style={{ background: color }} />
              {key}
            </span>
          ))}
        </div>
      </div>

      {selectedPlacement && (
        <div className="rounded-2xl border p-4 sm:p-5" style={{ background: card, borderColor: line }}>
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wide mb-1" style={{ color: "#004A98" }}>
                Selected unit
              </p>
              <h3 className="text-lg font-bold truncate" style={{ color: ink }}>
                {selectedPlacement.unit.institution_name || selectedPlacement.unit.location || "Unit"}
              </h3>
              <p className="text-sm mt-1" style={{ color: muted }}>
                {selectedPlacement.unit.municipality}, {selectedPlacement.unit.province}
              </p>
              <p className="text-xs mt-2" style={{ color: muted }}>
                {selectedPlacement.precision === "exact"
                  ? "Saved GPS coordinates"
                  : "Approximate position — save to store exact pin in database"}
              </p>
              <p className="text-xs font-mono mt-1" style={{ color: muted }}>
                {selectedPlacement.lat.toFixed(5)}, {selectedPlacement.lng.toFixed(5)}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <a
                href={`https://www.openstreetmap.org/?mlat=${selectedPlacement.lat}&mlon=${selectedPlacement.lng}#map=15/${selectedPlacement.lat}/${selectedPlacement.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border"
                style={{ borderColor: line, color: ink }}
              >
                <ExternalLink className="w-4 h-4" />
                Open in OSM
              </a>
              {!readOnly && selectedPlacement.precision !== "exact" && (
                <button
                  type="button"
                  disabled={savingId === selectedPlacement.unit.id}
                  onClick={() => saveCoordinates(selectedPlacement)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-60"
                  style={{ background: "linear-gradient(135deg,#004A98,#0066CC)" }}
                >
                  {savingId === selectedPlacement.unit.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  Save coordinates
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  mapInstanceRef.current?.setView(
                    [selectedPlacement.lat, selectedPlacement.lng],
                    14
                  );
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border"
                style={{ borderColor: line, color: ink }}
              >
                <Navigation className="w-4 h-4" />
                Focus map
              </button>
            </div>
          </div>
        </div>
      )}

      {!loading && !filteredUnits.length && (
        <p className="text-sm text-center py-8" style={{ color: muted }}>
          No STARBOOKS units match your filters.
        </p>
      )}
    </div>
  );
}
