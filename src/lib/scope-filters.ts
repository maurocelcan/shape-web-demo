import type { AuthUser, Member, Coach, Payment, MembershipPlan, Branch, Routine, GymClass } from "@/types";
import type { ChainEntry } from "@/data/mock-chains";

// ─── Chain access ─────────────────────────────────────────────────────────────

export function canAccessChain(user: AuthUser, chainId: string): boolean {
  const { scope } = user;
  if (scope.type === "global") return true;
  return scope.chainIds.includes(chainId);
}

export function canAccessBranch(user: AuthUser, branchId: string): boolean {
  const { scope } = user;
  if (scope.type === "global") return true;
  if (scope.type === "chain") return true; // chain admins can access all branches in their chains
  if (scope.type === "branch") return scope.branchIds.includes(branchId);
  if (scope.type === "coach") return scope.branchIds.includes(branchId);
  return false;
}

// ─── List filters ─────────────────────────────────────────────────────────────

export function filterChainsForUser(user: AuthUser, chains: ChainEntry[]): ChainEntry[] {
  const { scope } = user;
  if (scope.type === "global") return chains;
  return chains.filter((c) => scope.chainIds.includes(c.id));
}

export function filterBranchesForUser(user: AuthUser, branches: Branch[]): Branch[] {
  const { scope } = user;
  if (scope.type === "global") return branches;
  if (scope.type === "chain") return branches.filter((b) => scope.chainIds.includes(b.chainId));
  if (scope.type === "branch") return branches.filter((b) => scope.branchIds.includes(b.id));
  if (scope.type === "coach") return branches.filter((b) => scope.branchIds.includes(b.id));
  return [];
}

export function filterMembersForUser(
  user: AuthUser,
  members: Member[],
  branches: Branch[],
): Member[] {
  const { scope } = user;
  if (scope.type === "global") return members;

  const chainBranchIds = branches
    .filter((b) => scope.chainIds.includes(b.chainId))
    .map((b) => b.id);

  if (scope.type === "chain") {
    return members.filter((m) => chainBranchIds.includes(m.branchId));
  }
  if (scope.type === "branch") {
    return members.filter((m) => scope.branchIds.includes(m.branchId));
  }
  if (scope.type === "coach") {
    return members.filter(
      (m) => scope.branchIds.includes(m.branchId) || m.coachId === scope.coachId,
    );
  }
  return [];
}

export function filterCoachesForUser(
  user: AuthUser,
  coaches: Coach[],
  branches: Branch[],
): Coach[] {
  const { scope } = user;
  if (scope.type === "global") return coaches;

  const chainBranchIds = branches
    .filter((b) => scope.chainIds.includes(b.chainId))
    .map((b) => b.id);

  if (scope.type === "chain") {
    return coaches.filter((c) => chainBranchIds.includes(c.branchId));
  }
  if (scope.type === "branch") {
    return coaches.filter((c) => scope.branchIds.includes(c.branchId));
  }
  if (scope.type === "coach") {
    return coaches.filter((c) => c.id === scope.coachId || scope.branchIds.includes(c.branchId));
  }
  return [];
}

export function filterClassesForUser(
  user: AuthUser,
  classes: GymClass[],
  branches: Branch[],
): GymClass[] {
  const { scope } = user;
  if (scope.type === "global") return classes;

  const chainBranchIds = branches
    .filter((b) => scope.chainIds.includes(b.chainId))
    .map((b) => b.id);

  if (scope.type === "chain") {
    return classes.filter((c) => (c.branchId ? chainBranchIds.includes(c.branchId) : c.chainId ? scope.chainIds.includes(c.chainId) : true));
  }
  if (scope.type === "branch") {
    return classes.filter((c) => !c.branchId || scope.branchIds.includes(c.branchId));
  }
  if (scope.type === "coach") {
    return classes.filter(
      (c) => (c.branchId ? scope.branchIds.includes(c.branchId) : false) || c.coachId === scope.coachId,
    );
  }
  return [];
}

export function filterRoutinesForUser(
  user: AuthUser,
  routines: Routine[],
  _branches?: Branch[],
): Routine[] {
  const { scope } = user;
  if (scope.type === "global") return routines;
  // Routines don't have branchId — filter by coach or show all in scope
  if (scope.type === "chain") return routines;
  if (scope.type === "branch") return routines;
  if (scope.type === "coach") {
    return routines.filter((r) => r.coachId === scope.coachId);
  }
  return [];
}

export function filterPaymentsForUser(
  user: AuthUser,
  payments: Payment[],
  branches: Branch[],
): Payment[] {
  const { scope } = user;
  if (scope.type === "global") return payments;

  const chainBranchIds = branches
    .filter((b) => scope.chainIds.includes(b.chainId))
    .map((b) => b.id);

  if (scope.type === "chain") {
    return payments.filter((p) => chainBranchIds.includes(p.branchId));
  }
  if (scope.type === "branch") {
    return payments.filter((p) => scope.branchIds.includes(p.branchId));
  }
  if (scope.type === "coach") return [];
  return [];
}

export function filterMembershipPlansForUser(
  user: AuthUser,
  plans: MembershipPlan[],
  branches: Branch[],
): MembershipPlan[] {
  const { scope } = user;
  if (scope.type === "global") return plans;
  if (scope.type === "chain") {
    return plans.filter((p) => scope.chainIds.includes(p.chainId));
  }
  if (scope.type === "branch") {
    const chainBranchIds = branches
      .filter((b) => scope.branchIds.includes(b.id))
      .map((b) => b.chainId);
    return plans.filter(
      (p) =>
        chainBranchIds.includes(p.chainId) &&
        (!p.branchId || scope.branchIds.includes(p.branchId)),
    );
  }
  if (scope.type === "coach") return [];
  return [];
}
