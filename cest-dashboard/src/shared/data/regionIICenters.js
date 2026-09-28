/** Approximate WGS84 centers for Region II provinces (fallback when geocoding is unavailable). */
export const PROVINCE_CENTERS = {
  batanes: { lat: 20.4485, lng: 121.97, label: "Batanes" },
  cagayan: { lat: 17.6138, lng: 121.7269, label: "Cagayan" },
  isabela: { lat: 16.9754, lng: 121.8109, label: "Isabela" },
  "nueva vizcaya": { lat: 16.4817, lng: 121.1539, label: "Nueva Vizcaya" },
  quirino: { lat: 16.2704, lng: 121.5547, label: "Quirino" },
};

export const REGION_II_CENTER = { lat: 17.2, lng: 121.6, label: "Cagayan Valley" };

export function getProvinceCenter(provinceName) {
  if (!provinceName) return REGION_II_CENTER;
  const key = String(provinceName).trim().toLowerCase();
  return PROVINCE_CENTERS[key] || REGION_II_CENTER;
}
