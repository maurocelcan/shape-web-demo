"use client";

import { useBranchesStore } from "@/stores/branches-store";
import { useChainsStore } from "@/stores/chains-store";
import { useClassesStore } from "@/stores/classes-store";
import { useCoachesStore } from "@/stores/coaches-store";
import { useMembersStore } from "@/stores/members-store";
import { useMembershipPlansStore } from "@/stores/membership-plans-store";
import { usePaymentsStore } from "@/stores/payments-store";
import { useRoutineAssignmentsStore } from "@/stores/routine-assignments-store";
import { useRoutinesStore } from "@/stores/routines-store";
import { useRoomsStore } from "@/stores/rooms-store";
import type { InsightsData } from "@/types/insights";

export function useInsightsData(): InsightsData {
  const chains = useChainsStore((s) => s.chains);
  const branches = useBranchesStore((s) => s.branches);
  const members = useMembersStore((s) => s.members);
  const coaches = useCoachesStore((s) => s.coaches);
  const classes = useClassesStore((s) => s.classes);
  const routines = useRoutinesStore((s) => s.routines);
  const payments = usePaymentsStore((s) => s.payments);
  const membershipPlans = useMembershipPlansStore((s) => s.plans);
  const routineAssignments = useRoutineAssignmentsStore((s) => s.assignments);
  const rooms = useRoomsStore((s) => s.rooms);

  return {
    chains,
    branches,
    members,
    coaches,
    classes,
    routines,
    payments,
    membershipPlans,
    routineAssignments,
    rooms,
  };
}
