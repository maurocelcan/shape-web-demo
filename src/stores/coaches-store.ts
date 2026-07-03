import { create } from "zustand";
import { mockCoaches } from "@/data/mock-coaches";
import type { Coach } from "@/types";

interface CoachesState {
  coaches: Coach[];
  addCoach: (coach: Omit<Coach, "id" | "joinedAt" | "membersCount">) => void;
  updateCoach: (id: string, data: Partial<Coach>) => void;
  deleteCoach: (id: string) => void;
}

export const useCoachesStore = create<CoachesState>((set) => ({
  coaches: mockCoaches,

  addCoach: (data) =>
    set((s) => ({
      coaches: [
        ...s.coaches,
        {
          ...data,
          id: `coach_${Date.now()}`,
          joinedAt: new Date().toISOString().split("T")[0],
          membersCount: 0,
        },
      ],
    })),

  updateCoach: (id, data) =>
    set((s) => ({
      coaches: s.coaches.map((c) => (c.id === id ? { ...c, ...data } : c)),
    })),

  deleteCoach: (id) =>
    set((s) => ({ coaches: s.coaches.filter((c) => c.id !== id) })),
}));
