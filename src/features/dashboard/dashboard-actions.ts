import {
  BarChart3,
  Building2,
  CalendarDays,
  CreditCard,
  Dumbbell,
  LucideIcon,
  MapPin,
  Ticket,
  UserPlus,
  Users,
} from "lucide-react";
import { can } from "@/lib/permissions";
import type { AuthUser, Permission } from "@/types";

export type DashboardActionId =
  | "create-chain"
  | "create-branch"
  | "create-user"
  | "create-member"
  | "create-class"
  | "create-routine"
  | "create-plan"
  | "create-payment"
  | "assign-routine"
  | "view-members"
  | "view-classes"
  | "view-overdue-payments"
  | "view-plans"
  | "view-analytics";

export type DashboardQuickAction = {
  id: DashboardActionId;
  label: string;
  description: string;
  icon: LucideIcon;
  color: string;
  permission?: Permission;
  href?: string;
};

const ACTIONS: Record<DashboardActionId, DashboardQuickAction> = {
  "create-chain": { id: "create-chain", label: "Crear cadena", description: "Nueva red", icon: Building2, color: "#9745F5", permission: "chains:create" },
  "create-branch": { id: "create-branch", label: "Crear sede", description: "Nueva ubicación", icon: MapPin, color: "#44C8F5", permission: "branches:create" },
  "create-user": { id: "create-user", label: "Crear usuario", description: "Acceso backoffice", icon: UserPlus, color: "#22C55E", permission: "users:create" },
  "create-member": { id: "create-member", label: "Crear socio", description: "Alta de socio", icon: Users, color: "#9745F5", permission: "members:create" },
  "create-class": { id: "create-class", label: "Crear clase", description: "Nuevo horario", icon: CalendarDays, color: "#44C8F5", permission: "classes:create" },
  "create-routine": { id: "create-routine", label: "Crear rutina", description: "Programa nuevo", icon: Dumbbell, color: "#22C55E", permission: "routines:create" },
  "create-plan": { id: "create-plan", label: "Crear membresía", description: "Plan comercial", icon: Ticket, color: "#F59E0B", permission: "membershipPlans:create" },
  "create-payment": { id: "create-payment", label: "Registrar pago", description: "Cobranza manual", icon: CreditCard, color: "#F59E0B", permission: "payments:create" },
  "assign-routine": { id: "assign-routine", label: "Asignar rutina", description: "Ir a rutinas", icon: Dumbbell, color: "#9745F5", permission: "routines:assign", href: "/routines" },
  "view-members": { id: "view-members", label: "Ver alumnos", description: "Seguimiento", icon: Users, color: "#44C8F5", permission: "members:view", href: "/members" },
  "view-classes": { id: "view-classes", label: "Ver clases", description: "Agenda", icon: CalendarDays, color: "#22C55E", permission: "classes:view", href: "/classes" },
  "view-overdue-payments": { id: "view-overdue-payments", label: "Pagos vencidos", description: "Gestión de mora", icon: CreditCard, color: "#EF4444", permission: "payments:view", href: "/payments" },
  "view-plans": { id: "view-plans", label: "Ver planes", description: "Membresías", icon: Ticket, color: "#9745F5", permission: "membershipPlans:view", href: "/membership-plans" },
  "view-analytics": { id: "view-analytics", label: "Ver análisis", description: "Reportes", icon: BarChart3, color: "#44C8F5", permission: "analytics:view", href: "/analytics" },
};

const ROLE_ACTIONS: Record<AuthUser["role"], DashboardActionId[]> = {
  shape_super_admin: ["create-chain", "create-branch", "create-user", "create-plan", "create-payment", "view-analytics"],
  chain_admin: ["create-branch", "create-user", "create-member", "create-class", "create-plan", "create-payment"],
  branch_admin: ["create-member", "create-class", "create-routine", "create-payment", "create-plan", "view-classes"],
  coach: ["create-routine", "assign-routine", "create-class", "view-members", "view-classes"],
  finance_staff: ["create-payment", "create-plan", "view-overdue-payments", "view-plans", "view-analytics"],
};

export function getQuickActionsForUser(user: AuthUser): DashboardQuickAction[] {
  return ROLE_ACTIONS[user.role]
    .map((id) => ACTIONS[id])
    .filter((action) => !action.permission || can(user, action.permission));
}
