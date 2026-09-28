/**
 * Free geocoding via OpenStreetMap Nominatim (no API key).
 * Policy: max 1 request/second, include User-Agent.
 * https://operations.osmfoundation.org/policies/nominatim/
 */
import { getProvinceCenter, REGION_II_CENTER } from "../data/regionIICenters";

const CACHE_KEY = "cest_nominatim_cache_v1";
const USER_AGENT = "CEST-DOST-RegionII-Dashboard/1.0 (starbooks-map)";
const NOMINATIM_BASE = "https://nominatim.openstreetmap.org/search";
const MIN_INTERVAL_MS = 1100;

let lastRequestAt = 0;
let memoryCache = null;

function loadCache() {
  if (memoryCache) return memoryCache;
  try {
    memoryCache = JSON.parse(localStorage.getItem(CACHE_KEY) || "{}");
  } catch {
    memoryCache = {};
  }
  return memoryCache;
}

function saveCache(cache) {
  memoryCache = cache;
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    /* quota */
  }
}

async function rateLimitedFetch(url) {
  const wait = Math.max(0, MIN_INTERVAL_MS - (Date.now() - lastRequestAt));
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  lastRequestAt = Date.now();
  const res = await fetch(url, {
    headers: {
      Accept: "application/json",
      "User-Agent": USER_AGENT,
    },
  });
  if (!res.ok) throw new Error(`Geocoding failed (${res.status})`);
  return res.json();
}

export async function geocodeQuery(query) {
  const key = String(query).trim().toLowerCase();
  if (!key) return null;

  const cache = loadCache();
  if (cache[key]) return cache[key];

  const params = new URLSearchParams({
    q: query,
    format: "json",
    limit: "1",
    countrycodes: "ph",
  });

  try {
    const results = await rateLimitedFetch(`${NOMINATIM_BASE}?${params}`);
    if (!Array.isArray(results) || !results[0]) return null;
    const hit = {
      lat: Number(results[0].lat),
      lng: Number(results[0].lon),
      displayName: results[0].display_name,
      source: "nominatim",
    };
    cache[key] = hit;
    saveCache(cache);
    return hit;
  } catch (err) {
    console.warn("Nominatim geocode error:", err);
    return null;
  }
}

export async function resolveUnitPosition(unit) {
  const lat = unit?.latitude != null ? Number(unit.latitude) : null;
  const lng = unit?.longitude != null ? Number(unit.longitude) : null;

  if (Number.isFinite(lat) && Number.isFinite(lng)) {
    return {
      lat,
      lng,
      precision: "exact",
      source: unit.geocode_source || "manual",
      label: "Saved coordinates",
    };
  }

  const municipality = String(unit?.municipality || "").trim();
  const province = String(unit?.province || "").trim();
  const location = String(unit?.location || unit?.institution_name || "").trim();

  if (location && municipality && province) {
    const hit = await geocodeQuery(`${location}, ${municipality}, ${province}, Philippines`);
    if (hit) return { ...hit, precision: "address", label: hit.displayName };
  }

  if (municipality && province) {
    const hit = await geocodeQuery(`${municipality}, ${province}, Philippines`);
    if (hit) return { ...hit, precision: "municipality", label: hit.displayName };
  }

  if (province) {
    const center = getProvinceCenter(province);
    return {
      lat: center.lat,
      lng: center.lng,
      precision: "province",
      source: "fallback",
      label: `${center.label} (province center)`,
    };
  }

  return {
    lat: REGION_II_CENTER.lat,
    lng: REGION_II_CENTER.lng,
    precision: "region",
    source: "fallback",
    label: REGION_II_CENTER.label,
  };
}

/** Spread overlapping approximate pins so clusters remain visible. */
export function spreadPinPosition(lat, lng, index, total, precision) {
  if (precision === "exact" || total <= 1) return { lat, lng };
  const angle = (index / total) * Math.PI * 2;
  const radius = 0.006 + (index % 4) * 0.002;
  return {
    lat: lat + radius * Math.cos(angle),
    lng: lng + radius * Math.sin(angle) * 1.15,
  };
}

export const MAP_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

export const MAP_TILE_URL = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
