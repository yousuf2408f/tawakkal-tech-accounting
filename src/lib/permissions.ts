export type InventoryRole = "SUPER_ADMIN" | "ADMIN" | "STAFF";

const ADMIN_ROLES = new Set(["SUPER_ADMIN", "OWNER", "MANAGER", "ACCOUNTANT", "ADMIN"]);

export function mapSessionRole(role?: string | null): InventoryRole {
  if (role === "SUPER_ADMIN") return "SUPER_ADMIN";
  if (role && ADMIN_ROLES.has(role)) return "ADMIN";
  return "STAFF";
}

export function canViewInventory(_role: InventoryRole): boolean {
  return true;
}

export function canSellProduct(role: InventoryRole): boolean {
  return role === "SUPER_ADMIN" || role === "ADMIN" || role === "STAFF";
}

export function canEditProduct(role: InventoryRole): boolean {
  return role === "SUPER_ADMIN" || role === "ADMIN";
}

export function canDeleteProduct(role: InventoryRole): boolean {
  return role === "SUPER_ADMIN" || role === "ADMIN";
}

export function canArchiveProduct(role: InventoryRole): boolean {
  return role === "SUPER_ADMIN" || role === "ADMIN";
}

export function canRestoreProduct(role: InventoryRole): boolean {
  return role === "SUPER_ADMIN" || role === "ADMIN";
}

export function canPermanentDelete(role: InventoryRole): boolean {
  return role === "SUPER_ADMIN";
}

export function canBulkActions(role: InventoryRole): boolean {
  return role === "SUPER_ADMIN" || role === "ADMIN";
}

export function canAddProduct(role: InventoryRole): boolean {
  return role === "SUPER_ADMIN" || role === "ADMIN";
}
