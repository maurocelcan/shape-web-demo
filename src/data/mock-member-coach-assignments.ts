import type { MemberCoachAssignment } from "@/types";

export const mockMemberCoachAssignments: MemberCoachAssignment[] = [
  {
    id: "mca_01",
    memberId: "member_01",
    coachId: "coach_01",
    role: "primary",
    source: "manual",
    startDate: "2024-01-01",
    status: "active",
  },
  {
    id: "mca_02",
    memberId: "member_02",
    coachId: "coach_02",
    role: "primary",
    source: "manual",
    startDate: "2024-02-01",
    status: "active",
  },
  {
    id: "mca_03",
    memberId: "member_03",
    coachId: "coach_01",
    role: "routine_assignee",
    source: "routine_assignment",
    startDate: "2024-01-01",
    endDate: "2024-03-31",
    status: "inactive",
  },
];
