import type { AuthUser } from "@/types";
import type { Insight, InsightContextInput, InsightsData } from "@/types/insights";
import {
  filterBranchesForUser,
  filterClassesForUser,
  filterCoachesForUser,
  filterMembersForUser,
  filterMembershipPlansForUser,
  filterPaymentsForUser,
  filterRoutinesForUser,
} from "@/lib/scope-filters";
import {
  buildCoachLoadInsights,
  buildFullClassesInsights,
  buildHighOccupancyBranchInsights,
  buildMembersWithoutRoutineInsights,
  buildMembershipPlanInsights,
  buildPaymentInsights,
  buildRoomCapacityInsights,
  buildRoutineAssignmentInsights,
} from "./insight-rules";
import { sortInsightsByPriority, limitInsights } from "./insight-prioritization";

function uniqueInsights(insights: Insight[]): Insight[] {
  return Array.from(new Map(insights.map((insight) => [insight.id, insight])).values());
}

export function filterInsightsForUser(insights: Insight[], currentUser: AuthUser): Insight[] {
  return insights.filter((insight) => insight.roleVisibility.includes(currentUser.role));
}

function scopedData(currentUser: AuthUser, data: InsightsData): InsightsData {
  const branches = filterBranchesForUser(currentUser, data.branches);
  return {
    ...data,
    branches,
    members: filterMembersForUser(currentUser, data.members, data.branches),
    coaches: filterCoachesForUser(currentUser, data.coaches, data.branches),
    classes: filterClassesForUser(currentUser, data.classes, data.branches),
    routines: filterRoutinesForUser(currentUser, data.routines, data.branches),
    payments: filterPaymentsForUser(currentUser, data.payments, data.branches),
    membershipPlans: filterMembershipPlansForUser(currentUser, data.membershipPlans, data.branches),
    rooms: data.rooms.filter((room) => branches.some((branch) => branch.id === room.branchId)),
  };
}

export function generateInsightsForUser(currentUser: AuthUser, data: InsightsData): Insight[] {
  const scoped = scopedData(currentUser, data);
  const insights = [
    ...buildPaymentInsights(currentUser, scoped, scoped.payments, "dashboard"),
    ...buildMembersWithoutRoutineInsights(currentUser, scoped, scoped.members, "dashboard"),
    ...buildFullClassesInsights(currentUser, scoped, scoped.classes, "dashboard"),
    ...buildHighOccupancyBranchInsights(currentUser, scoped, scoped.branches, "dashboard"),
    ...buildRoomCapacityInsights(currentUser, scoped, scoped.rooms, scoped.classes, "dashboard"),
    ...buildRoutineAssignmentInsights(currentUser, scoped, scoped.routines, "dashboard"),
    ...buildCoachLoadInsights(currentUser, scoped, scoped.coaches, scoped.classes, "dashboard"),
    ...buildMembershipPlanInsights(currentUser, scoped, scoped.membershipPlans, scoped.payments, scoped.members, "dashboard"),
  ];

  return sortInsightsByPriority(filterInsightsForUser(uniqueInsights(insights), currentUser));
}

export function generateInsightsForContext({ currentUser, contextType, entityId, activeTab, data }: InsightContextInput): Insight[] {
  const scoped = scopedData(currentUser, data);
  const chainBranchIds = contextType === "chain" && entityId
    ? scoped.branches.filter((b) => b.chainId === entityId).map((b) => b.id)
    : undefined;

  const branchIds = contextType === "branch" && entityId
    ? [entityId]
    : chainBranchIds;

  const members = contextType === "member" && entityId
    ? scoped.members.filter((m) => m.id === entityId)
    : branchIds
      ? scoped.members.filter((m) => branchIds.includes(m.branchId))
      : scoped.members;

  const payments = contextType === "payment" && entityId
    ? scoped.payments.filter((p) => p.id === entityId)
    : contextType === "member" && entityId
      ? scoped.payments.filter((p) => p.memberId === entityId)
      : contextType === "membershipPlan" && entityId
        ? scoped.payments.filter((p) => p.membershipPlanId === entityId)
        : branchIds
          ? scoped.payments.filter((p) => branchIds.includes(p.branchId))
          : scoped.payments;

  const memberBranchIds = contextType === "member"
    ? Array.from(new Set(members.map((member) => member.branchId)))
    : undefined;

  const branches = memberBranchIds
    ? scoped.branches.filter((b) => memberBranchIds.includes(b.id))
    : branchIds
    ? scoped.branches.filter((b) => branchIds.includes(b.id))
    : contextType === "chain" && entityId
      ? scoped.branches.filter((b) => b.chainId === entityId)
      : scoped.branches;

  const rooms = memberBranchIds
    ? []
    : branchIds
    ? scoped.rooms.filter((room) => branchIds.includes(room.branchId))
    : contextType === "chain" && entityId
      ? scoped.rooms.filter((room) => branches.some((branch) => branch.id === room.branchId))
      : scoped.rooms;

  const classes = contextType === "member"
    ? []
    : contextType === "class" && entityId
    ? scoped.classes.filter((c) => c.id === entityId)
    : contextType === "coach" && entityId
      ? scoped.classes.filter((c) => c.coachId === entityId)
      : branchIds
        ? scoped.classes.filter((c) => c.branchId ? branchIds.includes(c.branchId) : false)
        : scoped.classes;

  const memberCoachIds = contextType === "member"
    ? Array.from(new Set(members.map((member) => member.coachId).filter(Boolean) as string[]))
    : undefined;

  const coaches = memberCoachIds
    ? scoped.coaches.filter((c) => memberCoachIds.includes(c.id))
    : contextType === "coach" && entityId
    ? scoped.coaches.filter((c) => c.id === entityId)
    : branchIds
      ? scoped.coaches.filter((c) => branchIds.includes(c.branchId))
      : scoped.coaches;

  const routines = contextType === "routine" && entityId
    ? scoped.routines.filter((r) => r.id === entityId)
    : contextType === "coach" && entityId
      ? scoped.routines.filter((r) => r.coachId === entityId)
      : scoped.routines;

  const plans = contextType === "membershipPlan" && entityId
    ? scoped.membershipPlans.filter((p) => p.id === entityId)
    : contextType === "chain" && entityId
      ? scoped.membershipPlans.filter((p) => p.chainId === entityId)
      : branchIds
        ? scoped.membershipPlans.filter((p) => !p.branchId || branchIds.includes(p.branchId))
        : scoped.membershipPlans;

  const allInsights = filterInsightsForContextType([
    ...buildPaymentInsights(currentUser, scoped, payments, contextType, entityId),
    ...buildMembersWithoutRoutineInsights(currentUser, scoped, members, contextType, entityId),
    ...buildFullClassesInsights(currentUser, scoped, classes, contextType, entityId),
    ...buildHighOccupancyBranchInsights(currentUser, scoped, branches, contextType, entityId),
    ...buildRoomCapacityInsights(currentUser, scoped, rooms, classes, contextType, entityId),
    ...buildRoutineAssignmentInsights(currentUser, scoped, routines, contextType, entityId),
    ...buildCoachLoadInsights(currentUser, scoped, coaches, classes, contextType, entityId),
    ...buildMembershipPlanInsights(currentUser, scoped, plans, payments, members, contextType, entityId),
  ], contextType);

  const insights = activeTab ? filterInsightsForTab(allInsights, activeTab) : allInsights;

  return sortInsightsByPriority(filterInsightsForUser(uniqueInsights(insights), currentUser));
}

export { sortInsightsByPriority, limitInsights };

function filterInsightsForTab(insights: Insight[], activeTab: string): Insight[] {
  const normalized = activeTab.toLowerCase();
  const tabCategories: Record<string, Insight["category"][]> = {
    sedes: ["branches", "capacity", "payments"],
    salones: ["capacity", "classes"],
    socios: ["members", "routines", "payments", "retention"],
    alumnos: ["members", "routines", "retention"],
    entrenadores: ["coaches", "classes"],
    usuarios: ["operations"],
    clases: ["classes", "capacity", "coaches"],
    rutinas: ["routines", "members"],
    pagos: ["payments", "membershipPlans"],
    programa: ["routines"],
    configuración: ["operations", "capacity"],
    configuracion: ["operations", "capacity"],
  };

  const categories = tabCategories[normalized];
  if (!categories) return insights;
  return insights.filter((insight) => categories.includes(insight.category));
}

function filterInsightsForContextType(insights: Insight[], contextType: Insight["contextType"]): Insight[] {
  const contextCategories: Partial<Record<Insight["contextType"], Insight["category"][]>> = {
    member: ["payments", "routines", "members", "coaches", "retention"],
    coach: ["coaches", "classes", "members", "routines"],
    routine: ["routines", "members"],
    payment: ["payments"],
    membershipPlan: ["membershipPlans", "payments", "growth"],
    class: ["classes", "coaches", "capacity"],
  };

  const categories = contextCategories[contextType];
  if (!categories) return insights;
  return insights.filter((insight) => categories.includes(insight.category));
}
