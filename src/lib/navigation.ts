import type { RoleType, Permission } from "@/types";

export interface NavItem {
  label: string;
  href: string;
  icon: string;
  roles: RoleType[];
  permission?: Permission;
}

const ALL_ROLES: RoleType[] = ["shape_super_admin", "chain_admin", "branch_admin", "coach", "finance_staff"];
const ADMIN_ROLES: RoleType[] = ["shape_super_admin", "chain_admin", "branch_admin", "finance_staff"];
const MGMT_ROLES: RoleType[] = ["shape_super_admin", "chain_admin", "branch_admin"];

export const NAV_ITEMS: NavItem[] = [
  {
    label: "Inicio",
    href: "/dashboard",
    icon: "Home",
    roles: ALL_ROLES,
    permission: "dashboard:view",
  },
  {
    label: "Cadenas",
    href: "/chains",
    icon: "Building2",
    roles: ALL_ROLES,
    permission: "chains:view",
  },
  {
    label: "Sedes",
    href: "/branches",
    icon: "MapPin",
    roles: ALL_ROLES,
    permission: "branches:view",
  },
  {
    label: "Usuarios",
    href: "/users",
    icon: "UserCog",
    roles: ["shape_super_admin", "chain_admin"],
    permission: "users:view",
  },
  {
    label: "Socios",
    href: "/members",
    icon: "Users",
    roles: ALL_ROLES,
    permission: "members:view",
  },
  {
    label: "Entrenadores",
    href: "/coaches",
    icon: "Dumbbell",
    roles: MGMT_ROLES,
    permission: "coaches:view",
  },
  {
    label: "Clases",
    href: "/classes",
    icon: "CalendarDays",
    roles: [...MGMT_ROLES, "coach"],
    permission: "classes:view",
  },
  {
    label: "Rutinas",
    href: "/routines",
    icon: "ClipboardList",
    roles: [...MGMT_ROLES, "coach"],
    permission: "routines:view",
  },
  {
    label: "Membresías",
    href: "/membership-plans",
    icon: "Ticket",
    roles: ADMIN_ROLES,
    permission: "membershipPlans:view",
  },
  {
    label: "Pagos",
    href: "/payments",
    icon: "CreditCard",
    roles: ADMIN_ROLES,
    permission: "payments:view",
  },
  {
    label: "Análisis",
    href: "/analytics",
    icon: "BarChart2",
    roles: ALL_ROLES,
    permission: "analytics:view",
  },
];

// Settings y Salir están en el UserMenu (topbar + sidebar footer)
export const NAV_BOTTOM: NavItem[] = [];
