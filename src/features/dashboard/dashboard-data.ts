import {
  Activity,
  AlertCircle,
  BarChart3,
  CalendarDays,
  CreditCard,
  Dumbbell,
  LucideIcon,
  MapPin,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  dashboardMonthLabels,
  dashboardMonthlyWeights,
  dashboardQuarterLabels,
  dashboardQuarterWeights,
  type DashboardSeriesMode,
} from "@/data/mock-dashboard";
import { can } from "@/lib/permissions";
import {
  filterBranchesForUser,
  filterChainsForUser,
  filterClassesForUser,
  filterCoachesForUser,
  filterMembersForUser,
  filterMembershipPlansForUser,
  filterPaymentsForUser,
  filterRoutinesForUser,
} from "@/lib/scope-filters";
import type { AuthUser, Branch, Coach, GymClass, Member, MembershipPlan, Payment, Routine, RoutineAssignment } from "@/types";
import type { ChainEntry } from "@/data/mock-chains";
import { formatCurrency, formatKpiValue, formatPercent } from "./dashboard-format";

export type DashboardKpi = {
  label: string;
  value: string;
  helper?: string;
  icon: LucideIcon;
  color: string;
  href?: string;
};

export type DashboardChartPoint = {
  label: string;
  value: number;
  secondary?: number;
  active?: boolean;
};

export type DashboardChart = {
  title: string;
  subtitle: string;
  unitLabel: string;
  primaryColor: string;
  data: DashboardChartPoint[];
  valueFormatter: (value: number) => string;
};

export type RecentActivity = {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  color: string;
  initials: string;
  href?: string;
};

export type ContextItem = {
  id: string;
  title: string;
  description: string;
  meta: string;
  value: string;
  href: string;
  color: string;
};

export type ContextPanel = {
  title: string;
  ctaLabel: string;
  ctaHref: string;
  items: ContextItem[];
};

export type DashboardScopedData = {
  chains: ChainEntry[];
  branches: Branch[];
  members: Member[];
  coaches: Coach[];
  classes: GymClass[];
  routines: Routine[];
  payments: Payment[];
  membershipPlans: MembershipPlan[];
  routineAssignments: RoutineAssignment[];
};

export function getDashboardScopedData(
  user: AuthUser,
  data: {
    chains: ChainEntry[];
    branches: Branch[];
    members: Member[];
    coaches: Coach[];
    classes: GymClass[];
    routines: Routine[];
    payments: Payment[];
    membershipPlans: MembershipPlan[];
    routineAssignments: RoutineAssignment[];
  },
): DashboardScopedData {
  return {
    chains: filterChainsForUser(user, data.chains),
    branches: filterBranchesForUser(user, data.branches),
    members: filterMembersForUser(user, data.members, data.branches),
    coaches: filterCoachesForUser(user, data.coaches, data.branches),
    classes: filterClassesForUser(user, data.classes, data.branches),
    routines: filterRoutinesForUser(user, data.routines, data.branches),
    payments: filterPaymentsForUser(user, data.payments, data.branches),
    membershipPlans: filterMembershipPlansForUser(user, data.membershipPlans, data.branches),
    routineAssignments: data.routineAssignments,
  };
}

function isToday(dateValue: string): boolean {
  return dateValue.startsWith("2026-06-19");
}

function paidAmount(payments: Payment[]): number {
  return payments.filter((p) => p.status === "paid").reduce((acc, p) => acc + p.amount, 0);
}

function pendingAmount(payments: Payment[]): number {
  return payments.filter((p) => p.status === "pending" || p.status === "overdue").reduce((acc, p) => acc + p.amount, 0);
}

function averageOccupancy(branches: Branch[]): number {
  if (branches.length === 0) return 0;
  return branches.reduce((acc, b) => acc + (b.capacity > 0 ? (b.membersCount / b.capacity) * 100 : 0), 0) / branches.length;
}

function classOccupancy(classes: GymClass[]): number {
  const withCapacity = classes.filter((c) => c.capacity > 0);
  if (withCapacity.length === 0) return 0;
  return withCapacity.reduce((acc, c) => acc + (c.enrolled / c.capacity) * 100, 0) / withCapacity.length;
}

function membersWithoutRoutine(scoped: DashboardScopedData): number {
  return scoped.members.filter(
    (member) =>
      member.status === "active" &&
      !member.routineId &&
      !scoped.routineAssignments.some((assignment) => assignment.memberId === member.id && assignment.status === "active"),
  ).length;
}

export function getDashboardKpis(user: AuthUser, scoped: DashboardScopedData): DashboardKpi[] {
  const activeMembers = scoped.members.filter((m) => m.status === "active").length;
  const monthClasses = scoped.classes.filter((c) => c.scheduledAt.startsWith("2026-06")).length;
  const pendingPayments = scoped.payments.filter((p) => p.status === "pending").length;
  const overduePayments = scoped.payments.filter((p) => p.status === "overdue").length;
  const activePlans = scoped.membershipPlans.filter((p) => p.status === "active").length;
  const activeRoutines = scoped.routineAssignments.filter((a) => a.status === "active").length;

  if (user.role === "coach") {
    const coachClasses = scoped.classes.filter((c) => user.scope.type !== "coach" || c.coachId === user.scope.coachId);
    return [
      { label: "Alumnos asignados", value: formatKpiValue(activeMembers), helper: `${membersWithoutRoutine(scoped)} sin rutina`, icon: Users, color: "#9745F5", href: "/members" },
      { label: "Rutinas activas", value: formatKpiValue(activeRoutines), helper: "asignaciones vigentes", icon: Dumbbell, color: "#22C55E", href: "/routines" },
      { label: "Clases hoy", value: formatKpiValue(coachClasses.filter((c) => isToday(c.scheduledAt)).length), helper: `${coachClasses.length} en tu agenda`, icon: CalendarDays, color: "#44C8F5", href: "/classes" },
      { label: "Ocupación clases", value: formatPercent(classOccupancy(coachClasses)), helper: "promedio de cupos", icon: Activity, color: "#F59E0B", href: "/classes" },
    ];
  }

  if (user.role === "finance_staff") {
    const collected = paidAmount(scoped.payments);
    const pending = pendingAmount(scoped.payments);
    const collectionRate = collected + pending > 0 ? (collected / (collected + pending)) * 100 : 0;
    return [
      { label: "Pagos pendientes", value: formatKpiValue(pendingPayments), helper: `${overduePayments} vencidos`, icon: CreditCard, color: "#F59E0B", href: "/payments" },
      { label: "Monto pendiente", value: formatCurrency(pending), helper: "pendiente + vencido", icon: AlertCircle, color: "#EF4444", href: "/payments" },
      { label: "Cobrado", value: formatCurrency(collected), helper: "pagos registrados", icon: TrendingUp, color: "#22C55E", href: "/payments" },
      { label: "Tasa cobranza", value: formatPercent(collectionRate), helper: `${activePlans} planes activos`, icon: BarChart3, color: "#44C8F5", href: "/analytics" },
    ];
  }

  if (user.role === "branch_admin") {
    return [
      { label: "Socios activos", value: formatKpiValue(activeMembers), helper: `de ${scoped.members.length} totales`, icon: Users, color: "#9745F5", href: "/members" },
      { label: "Entrenadores", value: formatKpiValue(scoped.coaches.length), helper: "asignados", icon: Dumbbell, color: "#44C8F5", href: "/coaches" },
      { label: "Clases del mes", value: formatKpiValue(monthClasses), helper: `${scoped.classes.filter((c) => isToday(c.scheduledAt)).length} hoy`, icon: CalendarDays, color: "#22C55E", href: "/classes" },
      { label: "Ocupación", value: formatPercent(averageOccupancy(scoped.branches)), helper: `${pendingPayments} pagos pendientes`, icon: Activity, color: "#F59E0B", href: "/branches" },
    ];
  }

  if (user.role === "chain_admin") {
    return [
      { label: "Socios activos", value: formatKpiValue(activeMembers), helper: `en ${scoped.branches.length} sedes`, icon: Users, color: "#9745F5", href: "/members" },
      { label: "Sedes activas", value: formatKpiValue(scoped.branches.filter((b) => b.status === "active").length), helper: "scope cadena", icon: MapPin, color: "#44C8F5", href: "/branches" },
      { label: "Clases del mes", value: formatKpiValue(monthClasses), helper: `${scoped.coaches.length} entrenadores`, icon: CalendarDays, color: "#22C55E", href: "/classes" },
      { label: "Ingresos estimados", value: formatCurrency(paidAmount(scoped.payments)), helper: `${overduePayments} vencidos`, icon: CreditCard, color: "#F59E0B", href: "/payments" },
    ];
  }

  return [
    { label: "Socios activos", value: formatKpiValue(activeMembers), helper: `${scoped.members.length} socios mock`, icon: Users, color: "#9745F5", href: "/members" },
    { label: "Entrenadores", value: formatKpiValue(scoped.coaches.length), helper: "activos en plataforma", icon: Dumbbell, color: "#44C8F5", href: "/coaches" },
    { label: "Sedes activas", value: formatKpiValue(scoped.branches.filter((b) => b.status === "active").length), helper: `${scoped.chains.length} cadenas`, icon: MapPin, color: "#22C55E", href: "/branches" },
    { label: "Ingresos mes", value: formatCurrency(paidAmount(scoped.payments)), helper: "pagos mock", icon: TrendingUp, color: "#F59E0B", href: "/payments" },
    { label: "Pagos vencidos", value: formatKpiValue(overduePayments), helper: "requieren gestión", icon: AlertCircle, color: "#EF4444", href: "/payments" },
  ];
}

function scaledSeries(total: number, mode: DashboardSeriesMode): DashboardChartPoint[] {
  if (mode === "TRIMESTRAL") {
    return dashboardQuarterLabels.map((label, index) => ({
      label,
      value: Math.max(0, Math.round(total * dashboardQuarterWeights[index])),
      active: index === dashboardQuarterLabels.length - 1,
    }));
  }

  return dashboardMonthLabels[mode].map((label, index, arr) => ({
    label,
    value: Math.max(0, Math.round(total * dashboardMonthlyWeights[mode][index])),
    active: index === arr.length - 1,
  }));
}

function financeSeries(payments: Payment[], mode: DashboardSeriesMode): DashboardChartPoint[] {
  const collected = paidAmount(payments);
  const pending = pendingAmount(payments);
  return scaledSeries(collected, mode).map((point, index, arr) => ({
    ...point,
    secondary: Math.max(0, Math.round(pending * ((index + 1) / arr.length))),
  }));
}

export function getDashboardChart(user: AuthUser, scoped: DashboardScopedData, mode: DashboardSeriesMode): DashboardChart {
  if (user.role === "finance_staff") {
    return {
      title: "COBRANZAS",
      subtitle: "Pagos cobrados vs pendientes dentro de tu scope",
      unitLabel: "ARS",
      primaryColor: "#22C55E",
      data: financeSeries(scoped.payments, mode),
      valueFormatter: formatCurrency,
    };
  }

  if (user.role === "coach") {
    return {
      title: "ALUMNOS ACTIVOS",
      subtitle: "Evolución de alumnos y rutinas asignadas",
      unitLabel: "alumnos",
      primaryColor: "#9745F5",
      data: scaledSeries(scoped.members.filter((m) => m.status === "active").length, mode),
      valueFormatter: formatKpiValue,
    };
  }

  if (user.role === "branch_admin") {
    return {
      title: "SOCIOS DE LA SEDE",
      subtitle: "Evolución filtrada por sede asignada",
      unitLabel: "socios",
      primaryColor: "#44C8F5",
      data: scaledSeries(scoped.members.filter((m) => m.status === "active").length, mode),
      valueFormatter: formatKpiValue,
    };
  }

  if (user.role === "chain_admin") {
    return {
      title: "SOCIOS DE LA CADENA",
      subtitle: "Evolución filtrada por cadena asignada",
      unitLabel: "socios",
      primaryColor: "#9745F5",
      data: scaledSeries(scoped.members.filter((m) => m.status === "active").length, mode),
      valueFormatter: formatKpiValue,
    };
  }

  return {
    title: "EVOLUCIÓN DE SOCIOS",
    subtitle: "Crecimiento acumulado global basado en datos mock reales",
    unitLabel: "socios",
    primaryColor: "#9745F5",
    data: scaledSeries(scoped.members.filter((m) => m.status === "active").length, mode),
    valueFormatter: formatKpiValue,
  };
}

export function getRecentActivityForUser(user: AuthUser, scoped: DashboardScopedData): RecentActivity[] {
  if (user.role === "finance_staff") {
    return scoped.payments.slice(0, 5).map((payment) => ({
      id: payment.id,
      title: payment.status === "overdue" ? "Pago vencido" : "Pago registrado",
      description: `${payment.memberName} · ${formatCurrency(payment.amount)}`,
      timestamp: payment.paidAt ? `Pagado ${payment.paidAt}` : `Vence ${payment.dueDate}`,
      color: payment.status === "overdue" ? "#EF4444" : "#F59E0B",
      initials: "PG",
      href: `/payments/${payment.id}`,
    }));
  }

  if (user.role === "coach") {
    return [
      ...scoped.routineAssignments.slice(0, 3).map((assignment) => {
        const member = scoped.members.find((m) => m.id === assignment.memberId);
        return {
          id: assignment.id,
          title: "Rutina asignada",
          description: member ? `${member.name} recibió una rutina` : "Asignación de rutina",
          timestamp: assignment.createdAt,
          color: "#9745F5",
          initials: "RT",
          href: member ? `/members/${member.id}` : "/routines",
        };
      }),
      ...scoped.classes.slice(0, 2).map((gymClass) => ({
        id: gymClass.id,
        title: "Clase programada",
        description: `${gymClass.name} · ${gymClass.enrolled}/${gymClass.capacity} cupos`,
        timestamp: gymClass.scheduledAt.split("T")[0],
        color: "#44C8F5",
        initials: "CL",
        href: `/classes/${gymClass.id}`,
      })),
    ];
  }

  const activities: RecentActivity[] = [
    ...scoped.members.slice(0, 2).map((member) => ({
      id: member.id,
      title: "Socio activo",
      description: `${member.name} · ${member.membershipType}`,
      timestamp: member.joinedAt,
      color: "#9745F5",
      initials: "SO",
      href: `/members/${member.id}`,
    })),
    ...scoped.classes.slice(0, 2).map((gymClass) => ({
      id: gymClass.id,
      title: "Clase en agenda",
      description: `${gymClass.name} · ${gymClass.enrolled}/${gymClass.capacity} cupos`,
      timestamp: gymClass.scheduledAt.split("T")[0],
      color: "#44C8F5",
      initials: "CL",
      href: `/classes/${gymClass.id}`,
    })),
    ...scoped.payments.slice(0, 2).map((payment) => ({
      id: payment.id,
      title: payment.status === "overdue" ? "Pago vencido" : "Pago registrado",
      description: `${payment.memberName} · ${formatCurrency(payment.amount)}`,
      timestamp: payment.paidAt ?? payment.dueDate,
      color: payment.status === "overdue" ? "#EF4444" : "#F59E0B",
      initials: "PG",
      href: `/payments/${payment.id}`,
    })),
  ];

  return activities.slice(0, 5);
}

export function getContextPanel(user: AuthUser, scoped: DashboardScopedData): ContextPanel {
  if (user.role === "chain_admin") {
    return {
      title: "TOP SEDES",
      ctaLabel: "VER SEDES",
      ctaHref: "/branches",
      items: scoped.branches
        .map((branch) => ({
          id: branch.id,
          title: branch.name,
          description: `${branch.city} · ${branch.membersCount} socios`,
          meta: `${scoped.classes.filter((c) => c.branchId === branch.id).length} clases`,
          value: formatPercent(branch.capacity > 0 ? (branch.membersCount / branch.capacity) * 100 : 0),
          href: `/branches/${branch.id}`,
          color: "#44C8F5",
        }))
        .sort((a, b) => Number.parseInt(b.value) - Number.parseInt(a.value))
        .slice(0, 4),
    };
  }

  if (user.role === "branch_admin") {
    return {
      title: "PRÓXIMAS CLASES",
      ctaLabel: "VER CLASES",
      ctaHref: "/classes",
      items: scoped.classes.slice(0, 4).map((gymClass) => ({
        id: gymClass.id,
        title: gymClass.name,
        description: gymClass.scheduledAt.replace("T", " · "),
        meta: `${gymClass.enrolled}/${gymClass.capacity} cupos`,
        value: gymClass.status,
        href: `/classes/${gymClass.id}`,
        color: "#22C55E",
      })),
    };
  }

  if (user.role === "coach") {
    return {
      title: "ALUMNOS PRIORITARIOS",
      ctaLabel: "VER ALUMNOS",
      ctaHref: "/members",
      items: scoped.members
        .filter((member) => member.status === "active")
        .slice(0, 4)
        .map((member) => ({
          id: member.id,
          title: member.name,
          description: member.routineId ? "Rutina asignada" : "Sin rutina activa",
          meta: member.lastVisit ? `Última actividad ${member.lastVisit}` : "Sin actividad reciente",
          value: member.routineId ? "Seguimiento" : "Asignar",
          href: `/members/${member.id}`,
          color: member.routineId ? "#22C55E" : "#F59E0B",
        })),
    };
  }

  if (user.role === "finance_staff") {
    return {
      title: "PAGOS PRIORITARIOS",
      ctaLabel: "VER PAGOS",
      ctaHref: "/payments",
      items: scoped.payments
        .filter((payment) => payment.status === "overdue" || payment.status === "pending")
        .slice(0, 4)
        .map((payment) => ({
          id: payment.id,
          title: payment.memberName,
          description: payment.membershipType,
          meta: `Vence ${payment.dueDate}`,
          value: formatCurrency(payment.amount),
          href: `/payments/${payment.id}`,
          color: payment.status === "overdue" ? "#EF4444" : "#F59E0B",
        })),
    };
  }

  return {
    title: "TOP CADENAS",
    ctaLabel: "VER TODAS",
    ctaHref: "/chains",
    items: scoped.chains.slice(0, 4).map((chain) => ({
      id: chain.id,
      title: chain.name,
      description: `${chain.sedes} sedes · ${chain.totalMembers} socios mock`,
      meta: chain.status === "active" ? "Activa" : "Inactiva",
      value: chain.ingresos,
      href: `/chains/${chain.id}`,
      color: chain.color,
    })),
  };
}

export function getHeroCopy(user: AuthUser, scoped: DashboardScopedData) {
  const firstName = user.name.split(" ")[0];
  if (user.role === "chain_admin") {
    const chainName = scoped.chains[0]?.name ?? firstName;
    return { eyebrow: "Admin de Cadena", title: chainName, subtitle: `Gestión de cadena — ${scoped.branches.length} sedes activas.` };
  }
  if (user.role === "branch_admin") {
    return { eyebrow: "Admin de Sede", title: scoped.branches[0]?.name ?? `Bienvenido, ${firstName}`, subtitle: "Gestión de sede — operación diaria." };
  }
  if (user.role === "coach") {
    return { eyebrow: "Entrenador", title: `Hola, ${firstName}`, subtitle: "Tus alumnos, clases y rutinas de hoy." };
  }
  if (user.role === "finance_staff") {
    return { eyebrow: "Finanzas", title: "Panel financiero", subtitle: "Pagos, membresías y cobranzas de tu cadena." };
  }
  return { eyebrow: "Super Admin", title: "Bienvenido a Shape", subtitle: "Vista global — todas las cadenas y sedes." };
}

export function hasPermission(user: AuthUser, permission: Parameters<typeof can>[1]): boolean {
  return can(user, permission);
}
