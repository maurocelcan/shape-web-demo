import type { AuthUser, Member, Payment, Branch, Coach, GymClass, Routine, MembershipPlan, ChartDataPoint } from "@/types";
import type { ChainEntry } from "@/data/mock-chains";
import {
  filterChainsForUser,
  filterBranchesForUser,
  filterMembersForUser,
  filterCoachesForUser,
  filterClassesForUser,
  filterRoutinesForUser,
  filterPaymentsForUser,
  filterMembershipPlansForUser,
} from "@/lib/scope-filters";
import {
  globalMembersGrowth,
  globalRevenueGrowth,
  chainMembersGrowth,
  chainRevenueGrowth,
  branchMembersGrowth,
  globalClassesGrowth,
  globalRoutinesGrowth,
} from "@/data/mock-analytics";

export interface AnalyticsKpi {
  label: string;
  value: string;
  rawValue: number;
  trend: "up" | "down" | "neutral";
  delta?: number;
  description?: string;
  color: string;
  category: "members" | "finance" | "operations" | "coaching";
}

export interface DistributionItem {
  label: string;
  value: number;
  color: string;
}

export interface RankingItem {
  id: string;
  name: string;
  value: number;
  max: number;
  color?: string;
  sub?: string;
}

export interface AnalyticsData {
  kpis: AnalyticsKpi[];
  membersGrowthSeries: ChartDataPoint[];
  revenueSeries: ChartDataPoint[];
  classesSeries: ChartDataPoint[];
  routinesSeries: ChartDataPoint[];
  branchRankings: RankingItem[];
  chainRankings: RankingItem[];
  occupancyRankings: RankingItem[];
  paymentStatusDist: DistributionItem[];
  membershipDist: DistributionItem[];
  memberStatusDist: DistributionItem[];
  paymentMethodDist: DistributionItem[];
  routineObjectiveDist: DistributionItem[];
  classTypeDist: DistributionItem[];
  overduePayments: Payment[];
  pendingPayments: Payment[];
  membersWithoutRoutine: Member[];
  membersWithoutCoach: Member[];
  recentMembers: Member[];
  scopedChains: ChainEntry[];
  scopedBranches: Branch[];
  scopedMembers: Member[];
  scopedCoaches: Coach[];
  scopedClasses: GymClass[];
  scopedRoutines: Routine[];
  scopedPayments: Payment[];
  scopedPlans: MembershipPlan[];
  totalMembersAggregate: number;
  paidRevenue: number;
  pendingAmount: number;
  overdueAmount: number;
  collectionRate: number;
  avgOccupancy: number;
}

export interface AllStores {
  chains: ChainEntry[];
  branches: Branch[];
  members: Member[];
  coaches: Coach[];
  classes: GymClass[];
  routines: Routine[];
  payments: Payment[];
  membershipPlans: MembershipPlan[];
}

export function formatCurrency(amount: number): string {
  if (amount >= 1_000_000) return `$${(amount / 1_000_000).toFixed(1)}M`;
  if (amount >= 1_000) return `$${Math.round(amount / 1_000)}K`;
  return `$${amount.toLocaleString("es-AR")}`;
}

export function getAnalyticsData(user: AuthUser, stores: AllStores): AnalyticsData {
  const { chains, branches, members, coaches, classes, routines, payments, membershipPlans } = stores;

  const scopedChains = filterChainsForUser(user, chains);
  const scopedBranches = filterBranchesForUser(user, branches);
  const scopedMembers = filterMembersForUser(user, members, branches);
  const scopedCoaches = filterCoachesForUser(user, coaches, branches);
  const scopedClasses = filterClassesForUser(user, classes, branches);
  const scopedRoutines = filterRoutinesForUser(user, routines);
  const scopedPayments = filterPaymentsForUser(user, payments, branches);
  const scopedPlans = filterMembershipPlansForUser(user, membershipPlans, branches);

  // Aggregate members from branch.membersCount (represents real branch population)
  const totalMembersAggregate = scopedBranches
    .filter((b) => b.status === "active")
    .reduce((sum, b) => sum + b.membersCount, 0);

  const paid = scopedPayments.filter((p) => p.status === "paid");
  const pending = scopedPayments.filter((p) => p.status === "pending");
  const overdue = scopedPayments.filter((p) => p.status === "overdue");
  const paidRevenue = paid.reduce((s, p) => s + p.amount, 0);
  const pendingAmount = pending.reduce((s, p) => s + p.amount, 0);
  const overdueAmount = overdue.reduce((s, p) => s + p.amount, 0);
  const totalDue = paidRevenue + pendingAmount + overdueAmount;
  const collectionRate = totalDue > 0 ? Math.round((paidRevenue / totalDue) * 100) : 100;

  const activeBranches = scopedBranches.filter((b) => b.status === "active");
  const avgOccupancy =
    activeBranches.length > 0
      ? Math.round(
          activeBranches.reduce((s, b) => s + (b.membersCount / b.capacity) * 100, 0) /
            activeBranches.length,
        )
      : 0;

  const activeRoutines = scopedRoutines.filter((r) => r.status === "active");
  const membersWithoutRoutine = scopedMembers.filter(
    (m) => !m.routineId && m.status === "active",
  );
  const membersWithoutCoach = scopedMembers.filter(
    (m) => !m.coachId && m.status === "active",
  );
  const recentMembers = [...scopedMembers]
    .sort((a, b) => new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime())
    .slice(0, 6);

  const kpis = buildKpis(user, {
    totalMembersAggregate,
    scopedChains,
    scopedBranches: activeBranches,
    scopedCoaches,
    scopedClasses,
    activeRoutines,
    scopedPlans,
    scopedMembers,
    paidRevenue,
    pendingAmount,
    overdueAmount,
    pendingCount: pending.length,
    overdueCount: overdue.length,
    collectionRate,
    avgOccupancy,
    membersWithoutRoutine,
    membersWithoutCoach,
  });

  // Chart series
  const scope = user.scope;
  let membersGrowthSeries = globalMembersGrowth;
  let revenueSeries = globalRevenueGrowth;
  if (scope.type === "chain" && scope.chainIds.length > 0) {
    membersGrowthSeries = chainMembersGrowth[scope.chainIds[0]] ?? globalMembersGrowth;
    revenueSeries = chainRevenueGrowth[scope.chainIds[0]] ?? globalRevenueGrowth;
  } else if (scope.type === "branch" && scope.branchIds.length > 0) {
    membersGrowthSeries = branchMembersGrowth[scope.branchIds[0]] ?? globalMembersGrowth;
    revenueSeries = revenueSeries.map((d) => ({ ...d, value: Math.round(d.value * 0.1) }));
  } else if (scope.type === "coach") {
    membersGrowthSeries = [
      { label: "Ene", value: 3 }, { label: "Feb", value: 4 }, { label: "Mar", value: 4 },
      { label: "Abr", value: 5 }, { label: "May", value: 6 }, { label: "Jun", value: scopedMembers.length },
    ];
    revenueSeries = [];
  }

  // Rankings
  const maxBranchMembers = Math.max(...activeBranches.map((b) => b.membersCount), 1);
  const branchRankings: RankingItem[] = activeBranches
    .sort((a, b) => b.membersCount - a.membersCount)
    .slice(0, 8)
    .map((b) => ({ id: b.id, name: b.name, value: b.membersCount, max: maxBranchMembers }));

  const maxChainMembers = Math.max(...scopedChains.map((c) => c.totalMembers), 1);
  const chainRankings: RankingItem[] = scopedChains
    .sort((a, b) => b.totalMembers - a.totalMembers)
    .map((c) => ({ id: c.id, name: c.name, value: c.totalMembers, max: maxChainMembers, color: c.color }));

  const occupancyRankings: RankingItem[] = activeBranches
    .map((b) => ({
      id: b.id,
      name: b.name,
      value: Math.round((b.membersCount / b.capacity) * 100),
      max: 100,
      sub: `${b.membersCount}/${b.capacity}`,
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 8);

  // Distributions
  const paymentStatusDist: DistributionItem[] = [
    { label: "Pagados", value: paid.length, color: "#22C55E" },
    { label: "Pendientes", value: pending.length, color: "#F59E0B" },
    { label: "Vencidos", value: overdue.length, color: "#EF4444" },
  ].filter((d) => d.value > 0);

  const membershipDist: DistributionItem[] = [
    { label: "Standard", value: scopedMembers.filter((m) => m.membershipType === "Standard").length, color: "#44C8F5" },
    { label: "Premium", value: scopedMembers.filter((m) => m.membershipType === "Premium").length, color: "#9745F5" },
    { label: "VIP", value: scopedMembers.filter((m) => m.membershipType === "VIP").length, color: "#F59E0B" },
  ].filter((d) => d.value > 0);

  const memberStatusDist: DistributionItem[] = [
    { label: "Activos", value: scopedMembers.filter((m) => m.status === "active").length, color: "#22C55E" },
    { label: "Pendientes", value: scopedMembers.filter((m) => m.status === "pending").length, color: "#F59E0B" },
    { label: "Inactivos", value: scopedMembers.filter((m) => m.status === "inactive").length, color: "#555570" },
    { label: "Suspendidos", value: scopedMembers.filter((m) => m.status === "suspended").length, color: "#EF4444" },
  ].filter((d) => d.value > 0);

  const methodMap: Record<string, number> = {};
  paid.forEach((p) => { if (p.method) methodMap[p.method] = (methodMap[p.method] ?? 0) + 1; });
  const METHOD_LABELS: Record<string, string> = { cash: "Efectivo", card: "Tarjeta", transfer: "Transferencia", mercadopago: "MercadoPago", other: "Otro" };
  const METHOD_COLORS: Record<string, string> = { cash: "#22C55E", card: "#9745F5", transfer: "#44C8F5", mercadopago: "#F59E0B", other: "#555570" };
  const paymentMethodDist: DistributionItem[] = Object.entries(methodMap).map(([m, v]) => ({ label: METHOD_LABELS[m] ?? m, value: v, color: METHOD_COLORS[m] ?? "#555570" }));

  const objMap: Record<string, number> = {};
  scopedRoutines.forEach((r) => { objMap[r.objective] = (objMap[r.objective] ?? 0) + 1; });
  const OBJ_LABELS: Record<string, string> = { strength: "Fuerza", hypertrophy: "Hipertrofia", cardio: "Cardio", mobility: "Movilidad", endurance: "Resistencia", general: "General" };
  const OBJ_COLORS: Record<string, string> = { strength: "#9745F5", hypertrophy: "#44C8F5", cardio: "#EF4444", mobility: "#22C55E", endurance: "#F59E0B", general: "#555570" };
  const routineObjectiveDist: DistributionItem[] = Object.entries(objMap).map(([o, v]) => ({ label: OBJ_LABELS[o] ?? o, value: v, color: OBJ_COLORS[o] ?? "#555570" }));

  const typeMap: Record<string, number> = {};
  scopedClasses.forEach((c) => { const t = c.type as string; typeMap[t] = (typeMap[t] ?? 0) + 1; });
  const TYPE_LABELS: Record<string, string> = { functional: "Funcional", spinning: "Spinning", musculacion: "Musculación", yoga: "Yoga", pilates: "Pilates", boxeo: "Boxeo", hiit: "HIIT", crossfit: "CrossFit" };
  const TYPE_COLORS: Record<string, string> = { functional: "#9745F5", spinning: "#44C8F5", musculacion: "#22C55E", yoga: "#F59E0B", pilates: "#EF4444", boxeo: "#FF6B35", hiit: "#8B5CF6", crossfit: "#0EA5E9" };
  const classTypeDist: DistributionItem[] = Object.entries(typeMap).map(([t, v]) => ({ label: TYPE_LABELS[t] ?? t, value: v, color: TYPE_COLORS[t] ?? "#555570" }));

  return {
    kpis,
    membersGrowthSeries,
    revenueSeries,
    classesSeries: globalClassesGrowth,
    routinesSeries: globalRoutinesGrowth,
    branchRankings,
    chainRankings,
    occupancyRankings,
    paymentStatusDist,
    membershipDist,
    memberStatusDist,
    paymentMethodDist,
    routineObjectiveDist,
    classTypeDist,
    overduePayments: overdue,
    pendingPayments: pending,
    membersWithoutRoutine,
    membersWithoutCoach,
    recentMembers,
    scopedChains,
    scopedBranches: activeBranches,
    scopedMembers,
    scopedCoaches,
    scopedClasses,
    scopedRoutines,
    scopedPayments,
    scopedPlans,
    totalMembersAggregate,
    paidRevenue,
    pendingAmount,
    overdueAmount,
    collectionRate,
    avgOccupancy,
  };
}

interface KpiInput {
  totalMembersAggregate: number;
  scopedChains: ChainEntry[];
  scopedBranches: Branch[];
  scopedCoaches: Coach[];
  scopedClasses: GymClass[];
  activeRoutines: Routine[];
  scopedPlans: MembershipPlan[];
  scopedMembers: Member[];
  paidRevenue: number;
  pendingAmount: number;
  overdueAmount: number;
  pendingCount: number;
  overdueCount: number;
  collectionRate: number;
  avgOccupancy: number;
  membersWithoutRoutine: Member[];
  membersWithoutCoach: Member[];
}

function kpi(label: string, value: string | number, rawValue: number, trend: "up" | "down" | "neutral", color: string, category: AnalyticsKpi["category"], delta?: number, description?: string): AnalyticsKpi {
  return { label, value: String(value), rawValue, trend, color, category, delta, description };
}

function buildKpis(user: AuthUser, d: KpiInput): AnalyticsKpi[] {
  const activeClassCount = d.scopedClasses.filter((c) => c.status !== "cancelled").length;
  const activePlanCount = d.scopedPlans.filter((p) => p.status === "active").length;

  switch (user.role) {
    case "shape_super_admin":
      return [
        kpi("Socios activos", d.totalMembersAggregate.toLocaleString(), d.totalMembersAggregate, "up", "#44C8F5", "members", 3),
        kpi("Cadenas activas", d.scopedChains.filter((c) => c.status === "active").length, d.scopedChains.length, "neutral", "#9745F5", "operations"),
        kpi("Sedes activas", d.scopedBranches.length, d.scopedBranches.length, "neutral", "#22C55E", "operations"),
        kpi("Entrenadores", d.scopedCoaches.length, d.scopedCoaches.length, "neutral", "#F59E0B", "coaching"),
        kpi("Ingresos cobrados", formatCurrency(d.paidRevenue), d.paidRevenue, "up", "#22C55E", "finance", 5),
        kpi("Pagos pendientes", d.pendingCount, d.pendingCount, d.pendingCount > 3 ? "down" : "neutral", "#F59E0B", "finance"),
        kpi("Pagos vencidos", d.overdueCount, d.overdueCount, d.overdueCount > 0 ? "down" : "up", "#EF4444", "finance"),
        kpi("Tasa de cobranza", `${d.collectionRate}%`, d.collectionRate, d.collectionRate >= 85 ? "up" : "down", "#9745F5", "finance", 2),
        kpi("Ocupación prom.", `${d.avgOccupancy}%`, d.avgOccupancy, d.avgOccupancy >= 70 ? "up" : "neutral", "#44C8F5", "operations"),
        kpi("Clases activas", activeClassCount, activeClassCount, "neutral", "#44C8F5", "operations"),
        kpi("Rutinas activas", d.activeRoutines.length, d.activeRoutines.length, "neutral", "#9745F5", "coaching"),
        kpi("Planes activos", activePlanCount, activePlanCount, "neutral", "#22C55E", "finance"),
      ];

    case "chain_admin":
      return [
        kpi("Socios en cadena", d.totalMembersAggregate.toLocaleString(), d.totalMembersAggregate, "up", "#44C8F5", "members", 2),
        kpi("Sedes activas", d.scopedBranches.length, d.scopedBranches.length, "neutral", "#22C55E", "operations"),
        kpi("Entrenadores", d.scopedCoaches.length, d.scopedCoaches.length, "neutral", "#F59E0B", "coaching"),
        kpi("Clases del período", activeClassCount, activeClassCount, "up", "#44C8F5", "operations"),
        kpi("Ingresos cobrados", formatCurrency(d.paidRevenue), d.paidRevenue, "up", "#22C55E", "finance", 4),
        kpi("Pagos pendientes", d.pendingCount, d.pendingCount, d.pendingCount > 2 ? "down" : "neutral", "#F59E0B", "finance"),
        kpi("Pagos vencidos", d.overdueCount, d.overdueCount, d.overdueCount > 0 ? "down" : "up", "#EF4444", "finance"),
        kpi("Tasa de cobranza", `${d.collectionRate}%`, d.collectionRate, d.collectionRate >= 85 ? "up" : "down", "#9745F5", "finance", 1),
        kpi("Ocupación prom.", `${d.avgOccupancy}%`, d.avgOccupancy, d.avgOccupancy >= 70 ? "up" : "neutral", "#44C8F5", "operations"),
        kpi("Rutinas asignadas", d.activeRoutines.length, d.activeRoutines.length, "neutral", "#9745F5", "coaching"),
      ];

    case "branch_admin":
      return [
        kpi("Socios activos", d.totalMembersAggregate.toLocaleString(), d.totalMembersAggregate, "up", "#44C8F5", "members", 2),
        kpi("Nuevos este mes", d.scopedMembers.filter((m) => m.joinedAt?.startsWith("2026-06")).length, d.scopedMembers.length, "up", "#22C55E", "members"),
        kpi("Entrenadores", d.scopedCoaches.length, d.scopedCoaches.length, "neutral", "#F59E0B", "coaching"),
        kpi("Clases del período", activeClassCount, activeClassCount, "neutral", "#44C8F5", "operations"),
        kpi("Ocupación", `${d.avgOccupancy}%`, d.avgOccupancy, d.avgOccupancy >= 70 ? "up" : "neutral", "#9745F5", "operations"),
        kpi("Pagos pendientes", d.pendingCount, d.pendingCount, d.pendingCount > 1 ? "down" : "neutral", "#F59E0B", "finance"),
        kpi("Rutinas activas", d.activeRoutines.length, d.activeRoutines.length, "neutral", "#9745F5", "coaching"),
        kpi("Sin rutina", d.membersWithoutRoutine.length, d.membersWithoutRoutine.length, d.membersWithoutRoutine.length > 3 ? "down" : "neutral", "#EF4444", "coaching"),
      ];

    case "coach":
      return [
        kpi("Alumnos asignados", d.scopedMembers.length, d.scopedMembers.length, "up", "#44C8F5", "coaching"),
        kpi("Rutinas activas", d.activeRoutines.length, d.activeRoutines.length, "up", "#9745F5", "coaching"),
        kpi("Rutinas totales", d.activeRoutines.length + 2, d.activeRoutines.length + 2, "neutral", "#44C8F5", "coaching"),
        kpi("Clases del período", activeClassCount, activeClassCount, "neutral", "#22C55E", "operations"),
        kpi("Sin rutina", d.membersWithoutRoutine.length, d.membersWithoutRoutine.length, d.membersWithoutRoutine.length > 0 ? "down" : "up", "#F59E0B", "coaching"),
        kpi("Sin entrenador", d.membersWithoutCoach.length, d.membersWithoutCoach.length, "neutral", "#555570", "coaching"),
      ];

    case "finance_staff":
      return [
        kpi("Ingresos cobrados", formatCurrency(d.paidRevenue), d.paidRevenue, "up", "#22C55E", "finance", 5),
        kpi("Pendiente de cobro", formatCurrency(d.pendingAmount), d.pendingAmount, d.pendingAmount > 0 ? "down" : "up", "#F59E0B", "finance"),
        kpi("Monto vencido", formatCurrency(d.overdueAmount), d.overdueAmount, d.overdueAmount > 0 ? "down" : "up", "#EF4444", "finance"),
        kpi("Tasa de cobranza", `${d.collectionRate}%`, d.collectionRate, d.collectionRate >= 85 ? "up" : "down", "#9745F5", "finance", 2),
        kpi("Pagos vencidos", d.overdueCount, d.overdueCount, d.overdueCount > 0 ? "down" : "up", "#EF4444", "finance"),
        kpi("Planes activos", activePlanCount, activePlanCount, "neutral", "#44C8F5", "finance"),
        kpi("Socios activos", d.totalMembersAggregate.toLocaleString(), d.totalMembersAggregate, "neutral", "#555570", "members"),
      ];

    default:
      return [];
  }
}
