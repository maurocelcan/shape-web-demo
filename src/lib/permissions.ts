import type { Permission, RoleType, AuthUser } from "@/types";

const ALL_PERMISSIONS: Permission[] = [
  "dashboard:view",
  "chains:view", "chains:create", "chains:update", "chains:delete",
  "branches:view", "branches:create", "branches:update", "branches:delete",
  "users:view", "users:create", "users:update", "users:delete",
  "members:view", "members:create", "members:update", "members:delete",
  "coaches:view", "coaches:create", "coaches:update", "coaches:delete",
  "classes:view", "classes:create", "classes:update", "classes:delete",
  "routines:view", "routines:create", "routines:update", "routines:assign", "routines:delete",
  "membershipPlans:view", "membershipPlans:create", "membershipPlans:update", "membershipPlans:delete",
  "payments:view", "payments:create", "payments:update", "payments:delete",
  "analytics:view",
];

export const ROLE_PERMISSIONS: Record<RoleType, Permission[]> = {
  shape_super_admin: ALL_PERMISSIONS,

  chain_admin: [
    "dashboard:view",
    "chains:view", "chains:update",
    "branches:view", "branches:create", "branches:update", "branches:delete",
    "users:view", "users:create", "users:update", "users:delete",
    "members:view", "members:create", "members:update", "members:delete",
    "coaches:view", "coaches:create", "coaches:update", "coaches:delete",
    "classes:view", "classes:create", "classes:update", "classes:delete",
    "routines:view", "routines:create", "routines:update", "routines:assign", "routines:delete",
    "membershipPlans:view", "membershipPlans:create", "membershipPlans:update", "membershipPlans:delete",
    "payments:view", "payments:create", "payments:update", "payments:delete",
    "analytics:view",
  ],

  branch_admin: [
    "dashboard:view",
    "chains:view",
    "branches:view", "branches:update",
    "members:view", "members:create", "members:update", "members:delete",
    "coaches:view", "coaches:create", "coaches:update",
    "classes:view", "classes:create", "classes:update", "classes:delete",
    "routines:view", "routines:create", "routines:update", "routines:assign",
    "membershipPlans:view", "membershipPlans:create", "membershipPlans:update",
    "payments:view", "payments:create", "payments:update",
    "analytics:view",
  ],

  coach: [
    "dashboard:view",
    "chains:view",
    "branches:view",
    "members:view", "members:create", "members:update",
    "classes:view", "classes:create", "classes:update",
    "routines:view", "routines:create", "routines:update", "routines:assign",
    "analytics:view",
  ],

  finance_staff: [
    "dashboard:view",
    "chains:view",
    "branches:view",
    "members:view",
    "membershipPlans:view", "membershipPlans:create", "membershipPlans:update",
    "payments:view", "payments:create", "payments:update",
    "analytics:view",
  ],
};

export function can(user: AuthUser | null, permission: Permission): boolean {
  if (!user) return false;
  return user.permissions.includes(permission);
}

export function getPermissionsForRole(role: RoleType): Permission[] {
  return ROLE_PERMISSIONS[role] ?? [];
}

export const ROLE_LABEL: Record<RoleType, string> = {
  shape_super_admin: "Super Admin",
  chain_admin: "Admin de Cadena",
  branch_admin: "Admin de Sede",
  coach: "Entrenador",
  finance_staff: "Finanzas",
};

export const ROLE_COLOR: Record<RoleType, string> = {
  shape_super_admin: "text-[#F59E0B]",
  chain_admin: "text-[#9745F5]",
  branch_admin: "text-[#44C8F5]",
  coach: "text-[#22C55E]",
  finance_staff: "text-[#F97316]",
};
