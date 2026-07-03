import { create } from "zustand";
import { mockMemberCoachAssignments } from "@/data/mock-member-coach-assignments";
import type { MemberCoachAssignment, CoachAssignmentRole, CoachAssignmentSource } from "@/types";

interface MemberCoachAssignmentsState {
  assignments: MemberCoachAssignment[];
  addAssignment: (data: Omit<MemberCoachAssignment, "id">) => MemberCoachAssignment;
  updateAssignment: (id: string, data: Partial<MemberCoachAssignment>) => void;
  removeAssignment: (id: string) => void;
  getByMember: (memberId: string) => MemberCoachAssignment[];
  getByCoach: (coachId: string) => MemberCoachAssignment[];
  getActiveByMember: (memberId: string) => MemberCoachAssignment[];
}

export const useMemberCoachAssignmentsStore = create<MemberCoachAssignmentsState>((set, get) => ({
  assignments: mockMemberCoachAssignments,

  addAssignment: (data) => {
    const assignment: MemberCoachAssignment = {
      ...data,
      id: `mca_${Date.now()}`,
    };
    set((s) => ({ assignments: [...s.assignments, assignment] }));
    return assignment;
  },

  updateAssignment: (id, data) =>
    set((s) => ({
      assignments: s.assignments.map((a) => (a.id === id ? { ...a, ...data } : a)),
    })),

  removeAssignment: (id) =>
    set((s) => ({
      assignments: s.assignments.map((a) =>
        a.id === id ? { ...a, status: "inactive" as const } : a
      ),
    })),

  getByMember: (memberId) =>
    get().assignments.filter((a) => a.memberId === memberId),

  getByCoach: (coachId) =>
    get().assignments.filter((a) => a.coachId === coachId),

  getActiveByMember: (memberId) =>
    get().assignments.filter((a) => a.memberId === memberId && a.status === "active"),
}));
