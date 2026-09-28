export const STAFF_ROLES = {
  ADMIN: "admin",
  ENCODER: "encoder",
  VIEWER: "viewer",
};

export const STAFF_ROLE_LABELS = {
  admin: "Administrator",
  encoder: "Encoder",
  viewer: "Viewer",
};

export function normalizeStaffRole(user) {
  if (!user) return null;
  const raw = (
    user.user_metadata?.role ||
    user.app_metadata?.role ||
    STAFF_ROLES.ADMIN
  )
    .toString()
    .toLowerCase();
  if (Object.values(STAFF_ROLES).includes(raw)) return raw;
  return STAFF_ROLES.ADMIN;
}
