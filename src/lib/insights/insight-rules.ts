import { can } from "@/lib/permissions";
import type { AuthUser, Branch, Coach, GymClass, Member, MembershipPlan, Payment, Room, Routine } from "@/types";
import type { Insight, InsightsData, InsightContextType } from "@/types/insights";
import { plural } from "./insight-copy";

const TODAY = "2026-06-19";

const financialRoles = ["shape_super_admin", "chain_admin", "branch_admin", "finance_staff"] as const;
const operationalRoles = ["shape_super_admin", "chain_admin", "branch_admin", "coach"] as const;

function makeId(parts: Array<string | undefined | number>): string {
  return parts.filter(Boolean).join(":");
}

function baseInsight(input: Omit<Insight, "createdAt" | "source"> & { source?: Insight["source"] }): Insight {
  return { ...input, source: input.source ?? "rule", createdAt: TODAY };
}

function branchName(branches: Branch[], id?: string): string {
  return branches.find((b) => b.id === id)?.name ?? "la sede";
}

function coachName(coaches: Coach[], id?: string): string {
  return coaches.find((c) => c.id === id)?.name ?? "el entrenador";
}

function roomClasses(room: Room, classes: GymClass[]): GymClass[] {
  return classes.filter((gymClass) => {
    if (gymClass.branchId !== room.branchId) return false;
    if (room.assignedClassIds?.includes(gymClass.id)) return true;
    if (gymClass.salonId) return gymClass.salonId === room.id;
    if (room.type === "musculacion") return gymClass.type === "musculacion";
    if (room.type === "funcional") return gymClass.type === "functional" || gymClass.type === "crossfit" || gymClass.type === "hiit";
    if (room.type === "cardio") return gymClass.type === "spinning" || gymClass.type === "hiit";
    if (room.type === "stretching") return gymClass.type === "yoga" || gymClass.type === "pilates";
    if (room.type === "clases" || room.type === "mixto") return gymClass.type !== "musculacion";
    return false;
  });
}

function estimateRoomOccupancy(room: Room, branch: Branch | undefined, classes: GymClass[]): number {
  const assigned = roomClasses(room, classes).filter((gymClass) => gymClass.status !== "cancelled");
  if (assigned.length > 0) {
    const peak = Math.max(...assigned.map((gymClass) => gymClass.capacity > 0 ? gymClass.enrolled / gymClass.capacity : 0));
    return Math.round(peak * 100);
  }

  const branchOccupancy = branch && branch.capacity > 0 ? Math.round((branch.membersCount / branch.capacity) * 100) : 0;
  const typeAdjustment: Record<Room["type"], number> = {
    musculacion: 14,
    funcional: 4,
    clases: -8,
    mixto: 0,
    cardio: -4,
    stretching: -18,
  };

  return Math.max(0, Math.min(100, branchOccupancy + (typeAdjustment[room.type] ?? 0)));
}

function memberHasActiveRoutine(member: Member, assignments: InsightsData["routineAssignments"]): boolean {
  return Boolean(member.routineId || assignments.some((a) => a.memberId === member.id && a.status === "active"));
}

function canSeeCoachClass(user: AuthUser, gymClass: GymClass): boolean {
  return user.scope.type !== "coach" || user.scope.coachId === gymClass.coachId || (gymClass.branchId ? user.scope.branchIds.includes(gymClass.branchId) : false);
}

function scopeIdsFor(items: { chainId?: string; branchId?: string }[]) {
  return {
    chainIds: Array.from(new Set(items.map((item) => item.chainId).filter(Boolean) as string[])),
    branchIds: Array.from(new Set(items.map((item) => item.branchId).filter(Boolean) as string[])),
  };
}

export function buildPaymentInsights(user: AuthUser, data: InsightsData, payments: Payment[], contextType: InsightContextType, entityId?: string): Insight[] {
  if (!financialRoles.includes(user.role as (typeof financialRoles)[number])) return [];

  const overdue = payments.filter((p) => p.status === "overdue");
  const pending = payments.filter((p) => p.status === "pending");
  if (overdue.length === 0 && pending.length === 0) return [];

  if (contextType === "member") {
    const payment = overdue[0] ?? pending[0];
    if (!payment) return [];
    const isOverdue = payment.status === "overdue";
    return [
      baseInsight({
        id: makeId(["member-payment", payment.status, entityId ?? payment.memberId, payment.id]),
        title: isOverdue ? "Este socio tiene un pago vencido" : "Este socio tiene un pago pendiente",
        description: isOverdue
          ? `El pago de ${payment.membershipType} está vencido. Conviene gestionarlo desde la pestaña Pagos.`
          : `Hay un pago de ${payment.membershipType} pendiente por $${payment.amount.toLocaleString("es-AR")}. Revisarlo ayuda a evitar atrasos.`,
        severity: isOverdue ? "warning" : "info",
        category: "payments",
        contextType,
        entityId,
        priority: isOverdue ? 92 : 68,
        roleVisibility: [...financialRoles],
        scope: { chainIds: payment.chainId ? [payment.chainId] : undefined, branchIds: [payment.branchId], memberIds: [payment.memberId] },
        metric: { label: isOverdue ? "Vencido" : "Pendiente", value: `$${payment.amount.toLocaleString("es-AR")}` },
        action: { label: "Ver pago", href: `/payments/${payment.id}`, type: "navigate" },
        evidence: [
          { label: "Socio", value: payment.memberName },
          { label: "Plan", value: payment.membershipType },
          { label: "Vencimiento", value: payment.dueDate },
        ],
      }),
    ];
  }

  if (overdue.length === 0) return [];

  const total = overdue.reduce((acc, p) => acc + p.amount, 0);
  const affectedBranches = Array.from(new Set(overdue.map((p) => p.branchId)));
  const topBranchId = affectedBranches
    .map((branchId) => ({ branchId, total: overdue.filter((p) => p.branchId === branchId).reduce((acc, p) => acc + p.amount, 0) }))
    .sort((a, b) => b.total - a.total)[0]?.branchId;

  const isSinglePayment = contextType === "payment" && entityId;
  const title = isSinglePayment
    ? "Este pago está vencido"
    : `${overdue.length} ${plural(overdue.length, "pago vencido", "pagos vencidos")} requieren gestión`;

  return [
    baseInsight({
      id: makeId(["payments-overdue", contextType, entityId ?? "scope"]),
      title,
      description: isSinglePayment
        ? `El pago de ${overdue[0]?.memberName ?? "este socio"} sigue pendiente y conviene gestionarlo antes de cerrar el período.`
        : `Hay $${total.toLocaleString("es-AR")} pendientes. ${branchName(data.branches, topBranchId)} concentra la mayor deuda.`,
      severity: overdue.length > 2 || total > 30000 ? "critical" : "warning",
      category: "payments",
      contextType,
      entityId,
      priority: 95 + overdue.length,
      roleVisibility: [...financialRoles],
      scope: scopeIdsFor(overdue),
      metric: { label: "Monto vencido", value: `$${total.toLocaleString("es-AR")}`, trend: "down" },
      action: { label: isSinglePayment ? "Marcar como pagado" : "Ver pagos vencidos", href: isSinglePayment ? `/payments/${entityId}` : "/payments", type: "navigate" },
      evidence: [
        { label: "Pagos afectados", value: overdue.length },
        { label: "Sedes afectadas", value: affectedBranches.length },
        { label: "Mayor deuda", value: branchName(data.branches, topBranchId) },
      ],
    }),
  ];
}

export function buildMembersWithoutRoutineInsights(user: AuthUser, data: InsightsData, members: Member[], contextType: InsightContextType, entityId?: string): Insight[] {
  if (!operationalRoles.includes(user.role as (typeof operationalRoles)[number])) return [];

  const activeMembers = members.filter((m) => m.status === "active");
  const withoutRoutine = activeMembers.filter((m) => !memberHasActiveRoutine(m, data.routineAssignments));
  if (withoutRoutine.length === 0) return [];

  const firstMember = withoutRoutine[0];
  const title = contextType === "member"
    ? "Este socio no tiene rutina activa"
    : `${withoutRoutine.length} ${plural(withoutRoutine.length, "socio activo no tiene", "socios activos no tienen")} rutina`;

  return [
    baseInsight({
      id: makeId(["members-without-routine", contextType, entityId ?? "scope"]),
      title,
      description: contextType === "member"
        ? "Asignar una rutina mejora la continuidad del entrenamiento y deja un próximo paso claro para el socio."
        : `${firstMember?.name ?? "Un socio"} y otros socios siguen sin rutina asignada. Resolverlo ayuda a sostener adherencia.`,
      severity: withoutRoutine.length >= 5 ? "warning" : "opportunity",
      category: "routines",
      contextType,
      entityId,
      priority: 78 + withoutRoutine.length,
      roleVisibility: [...operationalRoles],
      scope: {
        ...scopeIdsFor(withoutRoutine),
        memberIds: withoutRoutine.map((m) => m.id),
      },
      metric: { label: "Sin rutina", value: withoutRoutine.length, trend: "neutral" },
      action: { label: contextType === "member" ? "Asignar rutina" : "Ver socios", href: contextType === "member" ? `/members/${entityId}` : "/members", type: "navigate" },
      evidence: [
        { label: "Socios activos evaluados", value: activeMembers.length },
        { label: "Sin rutina activa", value: withoutRoutine.length },
      ],
    }),
  ];
}

export function buildFullClassesInsights(user: AuthUser, data: InsightsData, classes: GymClass[], contextType: InsightContextType, entityId?: string): Insight[] {
  if (!operationalRoles.includes(user.role as (typeof operationalRoles)[number])) return [];

  const fullClasses = classes.filter((c) => c.branchId && c.coachId && c.capacity > 0 && c.enrolled / c.capacity >= 0.9 && canSeeCoachClass(user, c));
  if (fullClasses.length === 0) return [];

  const top = [...fullClasses].sort((a, b) => b.enrolled / b.capacity - a.enrolled / a.capacity)[0];
  const pct = Math.round((top.enrolled / top.capacity) * 100);

  return [
    baseInsight({
      id: makeId(["classes-full", contextType, entityId ?? top.id]),
      title: contextType === "class" ? "Esta clase está al límite de capacidad" : `${top.name} está casi completa`,
      description: `La ocupación llegó al ${pct}% (${top.enrolled}/${top.capacity}). Puede convenir abrir otro horario o sumar cupos.`,
      severity: pct >= 100 ? "warning" : "opportunity",
      category: "classes",
      contextType,
      entityId: entityId ?? top.id,
      priority: 74 + pct,
      roleVisibility: [...operationalRoles],
      scope: { branchIds: top.branchId ? [top.branchId] : undefined, coachIds: top.coachId ? [top.coachId] : undefined },
      metric: { label: "Ocupación", value: `${pct}%`, trend: "up" },
      action: { label: "Crear clase similar", href: "/classes", type: "navigate" },
      evidence: [
        { label: "Clase", value: top.name },
        { label: "Sede", value: branchName(data.branches, top.branchId) },
        { label: "Entrenador", value: coachName(data.coaches, top.coachId) },
      ],
    }),
  ];
}

export function buildHighOccupancyBranchInsights(user: AuthUser, data: InsightsData, branches: Branch[], contextType: InsightContextType, entityId?: string): Insight[] {
  if (!operationalRoles.includes(user.role as (typeof operationalRoles)[number])) return [];

  const high = branches
    .filter((b) => b.capacity > 0)
    .map((b) => ({ branch: b, occupancy: Math.round((b.membersCount / b.capacity) * 100) }))
    .filter(({ occupancy }) => occupancy > 85)
    .sort((a, b) => b.occupancy - a.occupancy);

  if (high.length === 0) return [];
  const top = high[0];

  return [
    baseInsight({
      id: makeId(["branch-high-occupancy", contextType, entityId ?? top.branch.id]),
      title: `${top.branch.name} está cerca del límite operativo`,
      description: `La sede opera al ${top.occupancy}% de ocupación. Revisar horarios, salones o distribución de clases puede evitar saturación.`,
      severity: top.occupancy >= 95 ? "critical" : "warning",
      category: "capacity",
      contextType,
      entityId: entityId ?? top.branch.id,
      priority: 82 + top.occupancy,
      roleVisibility: [...operationalRoles],
      scope: { chainIds: [top.branch.chainId], branchIds: [top.branch.id] },
      metric: { label: "Ocupación", value: `${top.occupancy}%`, trend: "up" },
      action: { label: "Ver sede", href: `/branches/${top.branch.id}`, type: "navigate" },
      evidence: [
        { label: "Socios", value: top.branch.membersCount },
        { label: "Capacidad", value: top.branch.capacity },
      ],
    }),
  ];
}

export function buildRoomCapacityInsights(user: AuthUser, data: InsightsData, rooms: Room[], classes: GymClass[], contextType: InsightContextType, entityId?: string): Insight[] {
  if (!operationalRoles.includes(user.role as (typeof operationalRoles)[number])) return [];

  const candidates = rooms
    .filter((room) => room.status === "active")
    .map((room) => {
      const branch = data.branches.find((b) => b.id === room.branchId);
      const assigned = roomClasses(room, classes);
      const occupancy = estimateRoomOccupancy(room, branch, classes);
      return { room, branch, assigned, occupancy };
    })
    .filter(({ occupancy, assigned }) => occupancy >= 85 || occupancy < 25 || assigned.length === 0)
    .sort((a, b) => {
      const aPriority = a.occupancy >= 95 ? 3 : a.occupancy >= 85 ? 2 : 1;
      const bPriority = b.occupancy >= 95 ? 3 : b.occupancy >= 85 ? 2 : 1;
      return bPriority - aPriority || b.occupancy - a.occupancy;
    });

  const top = candidates[0];
  if (!top) return [];

  const saturated = top.occupancy >= 95;
  const high = top.occupancy >= 85;
  return [
    baseInsight({
      id: makeId(["room-capacity", contextType, entityId ?? top.room.id, top.room.id]),
      title: saturated
        ? `${top.room.name} está al máximo de capacidad`
        : high
          ? `${top.room.name} está cerca del límite`
          : `${top.room.name} tiene baja actividad`,
      description: saturated
        ? "El salón alcanzó su cupo máximo en los últimos registros. Podría convenir abrir otro horario o ampliar cupos."
        : high
          ? `La ocupación estimada llegó al ${top.occupancy}%. Revisar horarios pico puede evitar saturación.`
          : "No registra clases recientes. Puede usarse para una nueva propuesta o reasignar horarios.",
      severity: saturated ? "critical" : high ? "warning" : "opportunity",
      category: "capacity",
      contextType,
      entityId: entityId ?? top.room.id,
      priority: saturated ? 96 : high ? 86 + top.occupancy : 66,
      roleVisibility: ["shape_super_admin", "chain_admin", "branch_admin", "coach"],
      scope: { branchIds: [top.room.branchId], chainIds: top.branch ? [top.branch.chainId] : undefined },
      metric: { label: high || saturated ? "Ocupación" : "Clases activas", value: high || saturated ? `${top.occupancy}%` : top.assigned.length },
      action: { label: saturated ? "Crear clase" : high ? "Ver salón" : "Ver salones", href: top.branch ? `/branches/${top.branch.id}` : "/branches", type: "navigate" },
      evidence: [
        { label: "Salón", value: top.room.name },
        { label: "Sede", value: top.branch?.name ?? "Sede" },
        { label: "Capacidad", value: top.room.capacity },
        { label: "Ocupación estimada", value: `${top.occupancy}%` },
      ],
    }),
  ];
}

export function buildRoutineAssignmentInsights(user: AuthUser, data: InsightsData, routines: Routine[], contextType: InsightContextType, entityId?: string): Insight[] {
  if (!can(user, "routines:assign")) return [];

  const unassigned = routines.filter((r) => !r.memberId && !data.routineAssignments.some((a) => a.routineId === r.id && a.status === "active"));
  if (unassigned.length === 0) return [];

  const routine = contextType === "routine" && entityId ? unassigned.find((r) => r.id === entityId) : unassigned[0];
  if (!routine) return [];

  return [
    baseInsight({
      id: makeId(["routine-unassigned", contextType, routine.id]),
      title: contextType === "routine" ? "Esta rutina todavía no fue asignada" : `${unassigned.length} rutinas sin asignaciones activas`,
      description: "Las rutinas sin asignar pueden convertirse en plantillas útiles si se vinculan a socios con objetivos similares.",
      severity: "opportunity",
      category: "routines",
      contextType,
      entityId: routine.id,
      priority: 62 + unassigned.length,
      roleVisibility: ["shape_super_admin", "chain_admin", "branch_admin", "coach"],
      scope: { coachIds: [routine.coachId] },
      metric: { label: "Sin asignar", value: unassigned.length },
      action: { label: "Asignar rutina", href: `/routines/${routine.id}`, type: "navigate" },
      evidence: [
        { label: "Rutina", value: routine.name },
        { label: "Entrenador", value: coachName(data.coaches, routine.coachId) },
      ],
    }),
  ];
}

export function buildCoachLoadInsights(user: AuthUser, data: InsightsData, coaches: Coach[], classes: GymClass[], contextType: InsightContextType, entityId?: string): Insight[] {
  if (!operationalRoles.includes(user.role as (typeof operationalRoles)[number])) return [];

  const withoutClasses = coaches.filter((coach) => {
    if (user.scope.type === "coach" && user.scope.coachId !== coach.id) return false;
    return classes.every((c) => c.coachId !== coach.id || c.status === "cancelled");
  });

  const overloaded = coaches.filter((coach) => coach.membersCount >= 20);
  const insights: Insight[] = [];

  if (withoutClasses.length > 0 && contextType !== "member") {
    const coach = contextType === "coach" && entityId ? withoutClasses.find((c) => c.id === entityId) : withoutClasses[0];
    if (coach) {
      insights.push(baseInsight({
        id: makeId(["coach-without-classes", contextType, coach.id]),
        title: "Este entrenador no tiene clases programadas",
        description: `${coach.name} no aparece asociado a clases activas. Puede ser una oportunidad para abrir nuevos horarios.`,
        severity: "info",
        category: "coaches",
        contextType,
        entityId: coach.id,
        priority: 58,
        roleVisibility: [...operationalRoles],
        scope: { branchIds: [coach.branchId], coachIds: [coach.id] },
        metric: { label: "Clases activas", value: 0 },
        action: { label: "Crear clase", href: "/classes", type: "navigate" },
        evidence: [{ label: "Entrenador", value: coach.name }, { label: "Sede", value: branchName(data.branches, coach.branchId) }],
      }));
    }
  }

  if (overloaded.length > 0) {
    const coach = contextType === "coach" && entityId ? overloaded.find((c) => c.id === entityId) : overloaded[0];
    if (coach) {
      insights.push(baseInsight({
        id: makeId(["coach-overloaded", contextType, coach.id]),
        title: `${coach.name} tiene carga alta de alumnos`,
        description: `Tiene ${coach.membersCount} alumnos asignados. Revisar distribución ayuda a sostener calidad de seguimiento.`,
        severity: "warning",
        category: "coaches",
        contextType,
        entityId: coach.id,
        priority: 69 + coach.membersCount,
        roleVisibility: [...operationalRoles],
        scope: { branchIds: [coach.branchId], coachIds: [coach.id] },
        metric: { label: "Alumnos", value: coach.membersCount, trend: "up" },
        action: { label: "Ver entrenador", href: `/coaches/${coach.id}`, type: "navigate" },
        evidence: [{ label: "Entrenador", value: coach.name }, { label: "Sede", value: branchName(data.branches, coach.branchId) }],
      }));
    }
  }

  return insights;
}

export function buildMembershipPlanInsights(user: AuthUser, data: InsightsData, plans: MembershipPlan[], payments: Payment[], members: Member[], contextType: InsightContextType, entityId?: string): Insight[] {
  const insights: Insight[] = [];
  if (!financialRoles.includes(user.role as (typeof financialRoles)[number])) return insights;

  const plansWithOverdue = plans
    .map((plan) => {
      const planPayments = payments.filter((p) => p.membershipPlanId === plan.id || p.membershipType === plan.name || p.membershipType.includes(plan.name.replace("Plan ", "").split(" ")[0]));
      return { plan, overdue: planPayments.filter((p) => p.status === "overdue") };
    })
    .filter(({ overdue }) => overdue.length > 0);

  const candidate = contextType === "membershipPlan" && entityId
    ? plansWithOverdue.find(({ plan }) => plan.id === entityId)
    : plansWithOverdue[0];

  if (candidate) {
    insights.push(baseInsight({
      id: makeId(["plan-overdue", contextType, candidate.plan.id]),
      title: `${candidate.plan.name} tiene pagos vencidos asociados`,
      description: "Conviene revisar cobranza del plan y detectar si la mora se concentra por sede o tipo de membresía.",
      severity: "warning",
      category: "membershipPlans",
      contextType,
      entityId: candidate.plan.id,
      priority: 72 + candidate.overdue.length,
      roleVisibility: [...financialRoles],
      scope: { chainIds: [candidate.plan.chainId], branchIds: candidate.plan.branchId ? [candidate.plan.branchId] : undefined },
      metric: { label: "Pagos vencidos", value: candidate.overdue.length, trend: "down" },
      action: { label: "Ver pagos", href: "/payments", type: "navigate" },
      evidence: [
        { label: "Plan", value: candidate.plan.name },
        { label: "Pagos vencidos", value: candidate.overdue.length },
      ],
    }));
  }

  const activePlans = plans.filter((p) => p.status === "active");
  const topPlan = activePlans
    .map((plan) => ({ plan, count: members.filter((m) => m.membershipType === plan.name || plan.name.includes(m.membershipType)).length }))
    .sort((a, b) => b.count - a.count)[0];

  if (topPlan && topPlan.count > 0 && contextType !== "payment") {
    insights.push(baseInsight({
      id: makeId(["plan-popular", contextType, entityId ?? topPlan.plan.id]),
      title: `${topPlan.plan.name} lidera adopción`,
      description: `Concentra ${topPlan.count} socios activos dentro del scope. Puede servir como referencia para campañas o beneficios.`,
      severity: "success",
      category: "growth",
      contextType,
      entityId: topPlan.plan.id,
      priority: 42 + topPlan.count,
      roleVisibility: ["shape_super_admin", "chain_admin", "branch_admin", "finance_staff"],
      scope: { chainIds: [topPlan.plan.chainId], branchIds: topPlan.plan.branchId ? [topPlan.plan.branchId] : undefined },
      metric: { label: "Socios", value: topPlan.count, trend: "up" },
      action: { label: "Ver plan", href: `/membership-plans/${topPlan.plan.id}`, type: "navigate" },
      evidence: [{ label: "Plan", value: topPlan.plan.name }, { label: "Socios activos", value: topPlan.count }],
      source: "ai_mock",
    }));
  }

  return insights;
}
