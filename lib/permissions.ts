import { Role } from "@prisma/client";

const permissions: Record<Role, string[]> = {
  ADMIN: ["*"],
  DENTIST: ["patients:read", "patients:write", "clinical:write", "appointments:write", "budgets:write", "payments:read"],
  RECEPTION: ["patients:read", "patients:write", "appointments:write", "payments:write", "budgets:read"],
  ASSISTANT: ["patients:read", "clinical:read", "appointments:read"]
};

export function can(role: Role, permission: string) {
  const allowed = permissions[role] ?? [];
  return allowed.includes("*") || allowed.includes(permission);
}
