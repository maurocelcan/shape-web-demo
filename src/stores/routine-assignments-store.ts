import { create } from "zustand";
import { mockRoutineAssignments } from "@/data/mock-routine-assignments";
import type { RoutineAssignment, RoutineAssignmentStatus } from "@/types";

interface RoutineAssignmentsState {
  assignments: RoutineAssignment[];
  addAssignment: (data: Omit<RoutineAssignment, "id" | "createdAt">) => RoutineAssignment;
  updateAssignment: (id: string, data: Partial<RoutineAssignment>) => void;
  cancelAssignment: (id: string) => void;
  pauseAssignment: (id: string) => void;
  reactivateAssignment: (id: string) => void;
  completeAssignment: (id: string) => void;
  deleteAssignment: (id: string) => void;
  getByMember: (memberId: string) => RoutineAssignment[];
  getByRoutine: (routineId: string) => RoutineAssignment[];
  getActiveByMember: (memberId: string) => RoutineAssignment | undefined;
}

export const useRoutineAssignmentsStore = create<RoutineAssignmentsState>((set, get) => ({
  assignments: mockRoutineAssignments,

  addAssignment: (data) => {
    const assignment: RoutineAssignment = {
      ...data,
      id: `ra_${Date.now()}`,
      createdAt: new Date().toISOString().split("T")[0],
    };
    set((s) => ({ assignments: [...s.assignments, assignment] }));
    return assignment;
  },

  updateAssignment: (id, data) =>
    set((s) => ({
      assignments: s.assignments.map((a) => (a.id === id ? { ...a, ...data } : a)),
    })),

  cancelAssignment: (id) =>
    set((s) => ({
      assignments: s.assignments.map((a) =>
        a.id === id ? { ...a, status: "cancelled" as RoutineAssignmentStatus } : a
      ),
    })),

  pauseAssignment: (id) =>
    set((s) => ({
      assignments: s.assignments.map((a) =>
        a.id === id ? { ...a, status: "paused" as RoutineAssignmentStatus } : a
      ),
    })),

  reactivateAssignment: (id) =>
    set((s) => ({
      assignments: s.assignments.map((a) =>
        a.id === id ? { ...a, status: "active" as RoutineAssignmentStatus } : a
      ),
    })),

  completeAssignment: (id) =>
    set((s) => ({
      assignments: s.assignments.map((a) =>
        a.id === id ? { ...a, status: "completed" as RoutineAssignmentStatus } : a
      ),
    })),

  deleteAssignment: (id) =>
    set((s) => ({
      assignments: s.assignments.filter((a) => a.id !== id),
    })),

  getByMember: (memberId) => get().assignments.filter((a) => a.memberId === memberId),

  getByRoutine: (routineId) => get().assignments.filter((a) => a.routineId === routineId),

  getActiveByMember: (memberId) =>
    get().assignments.find((a) => a.memberId === memberId && a.status === "active"),
}));
