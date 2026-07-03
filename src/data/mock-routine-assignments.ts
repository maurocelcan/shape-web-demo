import type { RoutineAssignment } from "@/types";

export const mockRoutineAssignments: RoutineAssignment[] = [
  {
    id: "ra_01",
    routineId: "routine_01",
    memberId: "member_01",
    assignedByCoachId: "coach_01",
    startDate: "2024-03-01",
    endDate: "2024-06-30",
    status: "active",
    notes: "Enfocarse en técnica los primeros 2 meses.",
    createdAt: "2024-03-01",
  },
  {
    id: "ra_02",
    routineId: "routine_02",
    memberId: "member_02",
    assignedByCoachId: "coach_02",
    startDate: "2024-02-15",
    status: "active",
    createdAt: "2024-02-15",
  },
  {
    id: "ra_03",
    routineId: "routine_01",
    memberId: "member_03",
    assignedByCoachId: "coach_01",
    startDate: "2024-01-01",
    endDate: "2024-03-31",
    status: "completed",
    createdAt: "2024-01-01",
  },
];
